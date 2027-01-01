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
    "SELECT id, email, password_hash, is_active FROM admin_users WHERE email = $1 LIMIT 1",
    [email],
  );
  const admin = result.rows[0];
  const passwordMatches = Boolean(admin && admin.is_active && verifyPassword(password, admin.password_hash));
  if (process.env.VERCEL_ENV === "preview") {
    console.info("[admin-login-diagnostic]", {
      accountFound: Boolean(admin),
      accountActive: Boolean(admin?.is_active),
      passwordHashScheme: admin?.password_hash?.split("$")[0] || null,
      passwordMatches,
    });
  }
  if (!passwordMatches) {
    return NextResponse.json({ error: "ایمیل یا رمز عبور اشتباه است." }, { status: 401 });
  }
  const store = await cookies();
  store.set({ ...sessionCookieOptions(), value: createSessionValue(String(admin.id), admin.password_hash) });
  return NextResponse.json({ ok: true });
}
