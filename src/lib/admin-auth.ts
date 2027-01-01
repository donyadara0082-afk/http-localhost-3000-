import { createHmac, randomBytes, scryptSync, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { db } from "@/lib/db";

const COOKIE_NAME = "mary_admin";
const SESSION_SECONDS = 60 * 60 * 24 * 7;

export function hashPassword(password: string) {
  const salt = randomBytes(16).toString("hex");
  const derived = scryptSync(password, salt, 64).toString("hex");
  return `scrypt$${salt}$${derived}`;
}

export function verifyPassword(password: string, stored: string) {
  const [scheme, salt, expected] = stored.split("$");
  if (scheme !== "scrypt" || !salt || !expected) return false;
  const actual = scryptSync(password, salt, 64);
  const expectedBuffer = Buffer.from(expected, "hex");
  return actual.length === expectedBuffer.length && timingSafeEqual(actual, expectedBuffer);
}

export function safeTextEqual(a: string, b: string) {
  const left = Buffer.from(a);
  const right = Buffer.from(b);
  return left.length === right.length && timingSafeEqual(left, right);
}

export function sessionCookieOptions() {
  return {
    name: COOKIE_NAME,
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax" as const,
    path: "/",
    maxAge: SESSION_SECONDS,
  };
}

export function createSessionValue(adminId: string, passwordHash: string) {
  const expires = Math.floor(Date.now() / 1000) + SESSION_SECONDS;
  const payload = `${adminId}.${expires}`;
  const signature = createHmac("sha256", passwordHash).update(payload).digest("hex");
  return `${payload}.${signature}`;
}

export async function getAdminSession() {
  const store = await cookies();
  const raw = store.get(COOKIE_NAME)?.value;
  if (!raw) return null;
  const [adminId, expiresText, signature] = raw.split(".");
  const expires = Number(expiresText);
  if (!adminId || !signature || !Number.isSafeInteger(expires) || expires <= Math.floor(Date.now() / 1000)) return null;

  const result = await db.query(
    "SELECT id, email, password_hash FROM admin_users WHERE id = $1 AND is_active = TRUE LIMIT 1",
    [adminId],
  );
  if (!result.rows[0]) return null;

  const payload = `${adminId}.${expires}`;
  const expected = createHmac("sha256", result.rows[0].password_hash).update(payload).digest("hex");
  if (!safeTextEqual(signature, expected)) return null;
  return { id: String(result.rows[0].id), email: result.rows[0].email as string };
}
