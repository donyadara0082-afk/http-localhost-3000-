import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getAdminSession } from "@/lib/admin-auth";

export const runtime = "nodejs";

async function authorized() {
  return Boolean(await getAdminSession());
}

export async function GET() {
  if (!(await authorized())) return NextResponse.json({ error: "دسترسی غیرمجاز" }, { status: 401 });
  const result = await db.query(`
    SELECT p.id, p.name, p.slug, p.description, p.image_url, p.is_active, p.category_id,
           c.name AS category_name,
           COALESCE(json_agg(json_build_object(
             'id', v.id, 'sale_type', v.sale_type, 'label', v.label,
             'price_toman', v.price_toman, 'stock', v.stock,
             'package_quantity', v.package_quantity, 'is_active', v.is_active
           )) FILTER (WHERE v.id IS NOT NULL), '[]'::json) AS variants
      FROM products p
      LEFT JOIN categories c ON c.id = p.category_id
      LEFT JOIN product_variants v ON v.product_id = p.id
     GROUP BY p.id, c.name
     ORDER BY p.sort_order, p.id DESC
  `);
  return NextResponse.json({ products: result.rows });
}

export async function POST(request: Request) {
  if (!(await authorized())) return NextResponse.json({ error: "دسترسی غیرمجاز" }, { status: 401 });
  let body: any;
  try { body = await request.json(); } catch { return NextResponse.json({ error: "درخواست نامعتبر است." }, { status: 400 }); }
  const name = String(body.name || "").trim();
  const categoryId = Number(body.category_id);
  const variants = Array.isArray(body.variants) ? body.variants : [];
  if (!name || !Number.isInteger(categoryId) || variants.length === 0) {
    return NextResponse.json({ error: "نام، دسته‌بندی و حداقل یک نوع فروش لازم است." }, { status: 400 });
  }
  for (const v of variants) {
    if (!["single", "package"].includes(v.sale_type) || !String(v.label || "").trim() ||
        !Number.isSafeInteger(Number(v.price_toman)) || Number(v.price_toman) < 0 ||
        !Number.isSafeInteger(Number(v.stock)) || Number(v.stock) < 0 ||
        (v.sale_type === "package" && (!Number.isInteger(Number(v.package_quantity)) || Number(v.package_quantity) < 1))) {
      return NextResponse.json({ error: "اطلاعات قیمت، موجودی یا تعداد بسته معتبر نیست." }, { status: 400 });
    }
  }
  const client = await db.connect();
  try {
    await client.query("BEGIN");
    const slug = `product-${Date.now()}-${Math.floor(Math.random() * 10000)}`;
    const product = await client.query(
      `INSERT INTO products (category_id, name, slug, description, image_url, is_active)
       VALUES ($1,$2,$3,$4,$5,$6) RETURNING id`,
      [categoryId, name, slug, String(body.description || ""), body.image_url ? String(body.image_url) : null, Boolean(body.is_active)],
    );
    for (const v of variants) {
      await client.query(
        `INSERT INTO product_variants (product_id, sale_type, label, price_toman, stock, package_quantity, is_active)
         VALUES ($1,$2,$3,$4,$5,$6,$7)`,
        [product.rows[0].id, v.sale_type, String(v.label).trim(), Number(v.price_toman), Number(v.stock), v.sale_type === "package" ? Number(v.package_quantity) : null, v.is_active !== false],
      );
    }
    await client.query("COMMIT");
    return NextResponse.json({ ok: true, id: product.rows[0].id });
  } catch {
    await client.query("ROLLBACK");
    return NextResponse.json({ error: "ثبت محصول انجام نشد." }, { status: 500 });
  } finally { client.release(); }
}

export async function PUT(request: Request) {
  if (!(await authorized())) return NextResponse.json({ error: "دسترسی غیرمجاز" }, { status: 401 });
  let body: any;
  try { body = await request.json(); } catch { return NextResponse.json({ error: "درخواست نامعتبر است." }, { status: 400 }); }
  const id = Number(body.id);
  const name = String(body.name || "").trim();
  const categoryId = Number(body.category_id);
  const variants = Array.isArray(body.variants) ? body.variants : [];
  if (!Number.isSafeInteger(id) || !name || !Number.isInteger(categoryId) || variants.length === 0) {
    return NextResponse.json({ error: "اطلاعات محصول کامل نیست." }, { status: 400 });
  }
  for (const v of variants) {
    if (!["single", "package"].includes(v.sale_type) || !String(v.label || "").trim() ||
        !Number.isSafeInteger(Number(v.price_toman)) || Number(v.price_toman) < 0 ||
        !Number.isSafeInteger(Number(v.stock)) || Number(v.stock) < 0 ||
        (v.sale_type === "package" && (!Number.isInteger(Number(v.package_quantity)) || Number(v.package_quantity) < 1))) {
      return NextResponse.json({ error: "اطلاعات قیمت، موجودی یا تعداد بسته معتبر نیست." }, { status: 400 });
    }
  }
  const client = await db.connect();
  try {
    await client.query("BEGIN");
    const updated = await client.query(
      `UPDATE products SET category_id=$1, name=$2, description=$3, image_url=$4, is_active=$5, updated_at=NOW()
       WHERE id=$6 RETURNING id`,
      [categoryId, name, String(body.description || ""), body.image_url ? String(body.image_url) : null, Boolean(body.is_active), id],
    );
    if (!updated.rowCount) { await client.query("ROLLBACK"); return NextResponse.json({ error: "محصول پیدا نشد." }, { status: 404 }); }
    await client.query("DELETE FROM product_variants WHERE product_id=$1", [id]);
    for (const v of variants) {
      await client.query(
        `INSERT INTO product_variants (product_id, sale_type, label, price_toman, stock, package_quantity, is_active)
         VALUES ($1,$2,$3,$4,$5,$6,$7)`,
        [id, v.sale_type, String(v.label).trim(), Number(v.price_toman), Number(v.stock), v.sale_type === "package" ? Number(v.package_quantity) : null, v.is_active !== false],
      );
    }
    await client.query("COMMIT");
    return NextResponse.json({ ok: true });
  } catch {
    await client.query("ROLLBACK");
    return NextResponse.json({ error: "ویرایش محصول انجام نشد." }, { status: 500 });
  } finally { client.release(); }
}

export async function DELETE(request: Request) {
  if (!(await authorized())) return NextResponse.json({ error: "دسترسی غیرمجاز" }, { status: 401 });
  const { id } = await request.json().catch(() => ({}));
  if (!Number.isSafeInteger(Number(id))) return NextResponse.json({ error: "شناسه محصول معتبر نیست." }, { status: 400 });
  await db.query("DELETE FROM products WHERE id=$1", [Number(id)]);
  return NextResponse.json({ ok: true });
}
