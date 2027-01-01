import { NextResponse } from "next/server";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET() {
  const result = await db.query(
    "SELECT id, name, slug FROM categories WHERE is_active = TRUE ORDER BY sort_order, name",
  );
  return NextResponse.json({ categories: result.rows });
}
