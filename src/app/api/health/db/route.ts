import { NextResponse } from "next/server";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function GET() {
  try {
    const result = await db.query(`
      SELECT
        current_database() AS database_name,
        (
          SELECT COUNT(*)::int
          FROM information_schema.tables
          WHERE table_schema = 'public'
            AND table_type = 'BASE TABLE'
            AND table_name IN (
              'admin_users',
              'categories',
              'order_items',
              'orders',
              'product_variants',
              'products',
              'shipping_zones',
              'store_settings'
            )
        ) AS store_tables
    `);
    return NextResponse.json({
      status: "ok",
      database: "connected",
      databaseName: result.rows[0].database_name,
      storeTables: result.rows[0].store_tables,
    });
  } catch (error) {
    console.error("Database health check failed:", error);
    return NextResponse.json(
      { status: "error", database: "unavailable" },
      { status: 503 },
    );
  }
}
