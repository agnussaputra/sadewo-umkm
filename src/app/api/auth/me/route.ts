import { NextResponse } from "next/server";
import { getActiveStore, getSession } from "@/lib/auth";
import { isOwnerAdminEmail } from "@/lib/admin";

export async function GET() {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ user: null, store: null }, { status: 401 });
  }
  const store = await getActiveStore(session.storeId);
  return NextResponse.json({
    user: {
      id: session.userId,
      name: session.name,
      email: session.email,
      role: session.role,
      isOwnerAdmin: isOwnerAdminEmail(session.email),
    },
    store,
  });
}
