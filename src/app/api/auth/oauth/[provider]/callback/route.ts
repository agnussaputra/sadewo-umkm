import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { query } from "@/lib/db";
import { setSessionCookie } from "@/lib/auth";
import { slugify } from "@/lib/format";

export async function GET(
  req: Request,
  context: { params: Promise<{ provider: string }> }
) {
  const { provider } = await context.params;
  const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
  const url = new URL(req.url);
  const code = url.searchParams.get("code");
  const state = url.searchParams.get("state");

  const cookieStore = await cookies();
  const savedState = cookieStore.get("sadewo_oauth_state")?.value;
  if (!code || !state || state !== savedState) {
    return NextResponse.redirect(`${appUrl}/login?error=oauth_state_invalid`);
  }

  const redirectUri = `${appUrl}/api/auth/oauth/${provider}/callback`;
  let email = "";
  let name = "Pemilik UMKM";
  let providerId = "";
  let avatarUrl = "";

  try {
    if (provider === "google") {
      const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams({
          code,
          client_id: process.env.GOOGLE_CLIENT_ID || "",
          client_secret: process.env.GOOGLE_CLIENT_SECRET || "",
          redirect_uri: redirectUri,
          grant_type: "authorization_code",
        }),
      }).then((r) => r.json());

      const profile = await fetch("https://www.googleapis.com/oauth2/v2/userinfo", {
        headers: { Authorization: `Bearer ${tokenRes.access_token}` },
      }).then((r) => r.json());

      email = String(profile.email || "").toLowerCase();
      name = String(profile.name || "Pemilik UMKM");
      providerId = String(profile.id || "");
      avatarUrl = String(profile.picture || "");
    } else if (provider === "github") {
      const tokenRes = await fetch("https://github.com/login/oauth/access_token", {
        method: "POST",
        headers: { Accept: "application/json", "Content-Type": "application/json" },
        body: JSON.stringify({
          client_id: process.env.GITHUB_CLIENT_ID,
          client_secret: process.env.GITHUB_CLIENT_SECRET,
          code,
          redirect_uri: redirectUri,
        }),
      }).then((r) => r.json());

      const profile = await fetch("https://api.github.com/user", {
        headers: { Authorization: `Bearer ${tokenRes.access_token}` },
      }).then((r) => r.json());

      const emails = await fetch("https://api.github.com/user/emails", {
        headers: { Authorization: `Bearer ${tokenRes.access_token}` },
      }).then((r) => r.json());

      const primary = Array.isArray(emails) ? emails.find((e: { primary?: boolean }) => e.primary) : null;
      email = String(primary?.email || profile.email || "").toLowerCase();
      name = String(profile.name || profile.login || "Pemilik UMKM");
      providerId = String(profile.id || "");
      avatarUrl = String(profile.avatar_url || "");
    } else if (provider === "facebook") {
      const tokenUrl = new URL("https://graph.facebook.com/v19.0/oauth/access_token");
      tokenUrl.searchParams.set("client_id", process.env.FACEBOOK_CLIENT_ID || "");
      tokenUrl.searchParams.set("client_secret", process.env.FACEBOOK_CLIENT_SECRET || "");
      tokenUrl.searchParams.set("redirect_uri", redirectUri);
      tokenUrl.searchParams.set("code", code);
      const tokenRes = await fetch(tokenUrl.toString()).then((r) => r.json());

      const profile = await fetch(
        `https://graph.facebook.com/me?fields=id,name,email,picture&access_token=${tokenRes.access_token}`
      ).then((r) => r.json());

      email = String(profile.email || "").toLowerCase();
      name = String(profile.name || "Pemilik UMKM");
      providerId = String(profile.id || "");
      avatarUrl = String(profile.picture?.data?.url || "");
    }

    if (!email) {
      return NextResponse.redirect(`${appUrl}/login?error=email_tidak_ditemukan`);
    }

    // Auto-link atau buat user + store baru
    const existing = await query<{ id: string; name: string; email: string; role: string }>(
      "SELECT id, name, email, role FROM users WHERE email = $1 LIMIT 1",
      [email]
    );

    let user = existing.rows[0];
    if (!user) {
      const created = await query<{ id: string; name: string; email: string; role: string }>(
        `INSERT INTO users (name, email, role, auth_provider, provider_id, avatar_url, email_verified)
         VALUES ($1, $2, 'owner', $3, $4, $5, TRUE)
         RETURNING id, name, email, role`,
        [name, email, provider, providerId, avatarUrl]
      );
      user = created.rows[0];
    } else {
      await query(
        "UPDATE users SET auth_provider = $1, provider_id = $2, avatar_url = COALESCE(NULLIF($3, ''), avatar_url) WHERE id = $4",
        [provider, providerId, avatarUrl, user.id]
      );
    }

    let storeRes = await query<{ id: string }>(
      "SELECT id FROM stores WHERE owner_id = $1 ORDER BY created_at ASC LIMIT 1",
      [user.id]
    );
    if (!storeRes.rows[0]) {
      const storeName = `Toko ${user.name}`;
      storeRes = await query<{ id: string }>(
        `INSERT INTO stores (owner_id, name, slug, category, subscription_plan, ai_token_balance, monthly_ai_quota)
         VALUES ($1, $2, $3, 'kuliner', 'free', 10, 10)
         RETURNING id`,
        [user.id, storeName, slugify(storeName)]
      );
    }

    await setSessionCookie({
      userId: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
      storeId: storeRes.rows[0].id,
    });

    return NextResponse.redirect(`${appUrl}/dashboard`);
  } catch (err) {
    console.error("OAuth callback error:", err);
    return NextResponse.redirect(`${appUrl}/login?error=oauth_gagal`);
  }
}
