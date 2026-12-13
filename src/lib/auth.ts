import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import { query } from "./db";

export interface SessionPayload {
  userId: string;
  email: string;
  name: string;
  role: string;
  storeId: string;
}

const COOKIE_NAME = process.env.SESSION_COOKIE_NAME || "sadewo_session";

function getSecretKey(): Uint8Array {
  const secret = process.env.JWT_SECRET || "sadewo_dev_fallback_secret_key_32chars_min";
  return new TextEncoder().encode(secret);
}

export async function signSessionToken(payload: SessionPayload): Promise<string> {
  return new SignJWT({ ...payload })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(getSecretKey());
}

export async function verifySessionToken(token: string): Promise<SessionPayload | null> {
  try {
    const { payload } = await jwtVerify(token, getSecretKey());
    if (!payload.userId || !payload.storeId) return null;
    return {
      userId: String(payload.userId),
      email: String(payload.email || ""),
      name: String(payload.name || ""),
      role: String(payload.role || "owner"),
      storeId: String(payload.storeId),
    };
  } catch {
    return null;
  }
}

export async function setSessionCookie(payload: SessionPayload): Promise<void> {
  const token = await signSessionToken(payload);
  const cookieStore = await cookies();
  cookieStore.set(COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });
}

export async function clearSessionCookie(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.set(COOKIE_NAME, "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });
}

export async function getSession(): Promise<SessionPayload | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(COOKIE_NAME)?.value;
  if (!token) return null;
  return verifySessionToken(token);
}

export async function getActiveStore(storeId: string) {
  const res = await query<{
    id: string;
    name: string;
    slug: string;
    category: string;
    whatsapp_number: string | null;
    city: string | null;
    subscription_plan: "free" | "pro" | "b2b";
    ai_token_balance: number;
    monthly_ai_quota: number;
    wa_auto_reply_enabled: boolean;
  }>(
    `SELECT id, name, slug, category, whatsapp_number, city,
            subscription_plan, ai_token_balance, monthly_ai_quota, wa_auto_reply_enabled
     FROM stores WHERE id = $1 LIMIT 1`,
    [storeId]
  );
  return res.rows[0] || null;
}

export const getAuthUser = getSession;
