import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { db } from "@/lib/db";
import { createSessionValue, sessionCookieOptions, verifyPassword } from "@/lib/admin-auth";

export const runtime = "nodejs";

export async function POST(request: Request) {
  let body: { email?: string; password?: string };
  try { body = await request.json(); } catch { return NextResponse.json({ error: "درخواست نامعتبر است." }, { status: 400 }); }
  const email = String(body.email || "").trim().toLowerCase();
  const password = String(body.password || "");
  const result = await db.query(
    "SELECT id, email, password_hash FROM admin_users WHERE email = $1 AND is_active = TRUE LIMIT 1",
    [email],
  );
  const admin = result.rows[0];
  if (!admin || !verifyPassword(password, admin.password_hash)) {
    return NextResponse.json({ error: "ایمیل یا رمز عبور اشتباه است." }, { status: 401 });
  }
  const store = await cookies();
  store.set({ ...sessionCookieOptions(), value: createSessionValue(String(admin.id), admin.password_hash) });
  return NextResponse.json({ ok: true });
}
