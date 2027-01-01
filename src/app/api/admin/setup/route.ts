import { createHash } from "node:crypto";
import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { createSessionValue, hashPassword, safeTextEqual, sessionCookieOptions } from "@/lib/admin-auth";
import { cookies } from "next/headers";

export const runtime = "nodejs";

export async function POST(request: Request) {
  let body: { token?: string; email?: string; password?: string };
  try { body = await request.json(); } catch { return NextResponse.json({ error: "درخواست نامعتبر است." }, { status: 400 }); }

  const token = String(body.token || "");
  const email = String(body.email || "").trim().toLowerCase();
  const password = String(body.password || "");
  if (!token || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || password.length < 12) {
    return NextResponse.json({ error: "ایمیل معتبر و رمز عبور حداقل ۱۲ کاراکتری وارد کنید." }, { status: 400 });
  }

  const client = await db.connect();
  try {
    await client.query("BEGIN");
    const setup = await client.query("SELECT value FROM store_settings WHERE key = 'admin_setup_token_hash' FOR UPDATE");
    const savedHash = setup.rows[0]?.value;
    const suppliedHash = createHash("sha256").update(token).digest("hex");
    if (!savedHash || !safeTextEqual(String(savedHash), suppliedHash)) {
      await client.query("ROLLBACK");
      return NextResponse.json({ error: "کد راه‌اندازی معتبر نیست یا قبلاً استفاده شده است." }, { status: 403 });
    }

    const existing = await client.query("SELECT COUNT(*)::int AS count FROM admin_users");
    if (existing.rows[0].count > 0) {
      await client.query("DELETE FROM store_settings WHERE key = 'admin_setup_token_hash'");
      await client.query("COMMIT");
      return NextResponse.json({ error: "حساب مدیریت قبلاً ساخته شده است. وارد شوید." }, { status: 409 });
    }

    const passwordHash = hashPassword(password);
    const created = await client.query(
      "INSERT INTO admin_users (email, password_hash, is_active) VALUES ($1, $2, TRUE) RETURNING id, email",
      [email, passwordHash],
    );
    await client.query("DELETE FROM store_settings WHERE key = 'admin_setup_token_hash'");
    await client.query("COMMIT");

    const cookieStore = await cookies();
    cookieStore.set({ ...sessionCookieOptions(), value: createSessionValue(String(created.rows[0].id), passwordHash) });
    return NextResponse.json({ ok: true });
  } catch {
    await client.query("ROLLBACK");
    return NextResponse.json({ error: "ساخت حساب مدیریت انجام نشد. دوباره تلاش کنید." }, { status: 500 });
  } finally {
    client.release();
  }
}
