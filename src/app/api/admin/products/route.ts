import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getAdminSession } from "@/lib/admin-auth";

export const runtime = "nodejs";
async function authorized() { return Boolean(await getAdminSession()); }

function normalizeCategories(body: any) {
  const raw = Array.isArray(body.category_ids) ? body.category_ids : [body.category_id];
  return [...new Set(raw.map(Number).filter((n: number) => Number.isSafeInteger(n) && n > 0))];
}
function normalizeVariants(input: any[]) {
  return input.map((v) => {
    const kind = ["whole", "slice", "weight", "count"].includes(v.option_kind) ? v.option_kind : (v.sale_type === "single" ? "whole" : "count");
    return { ...v, category_id: Number(v.category_id), option_kind: kind, sale_type: kind === "whole" ? "single" : "package" };
  });
}
function validateVariants(variants: any[]) {
  for (const v of variants) {
    if (!Number.isSafeInteger(v.category_id) || v.category_id < 1 || !["whole", "slice", "weight", "count"].includes(v.option_kind) ||
        !String(v.label || "").trim() ||
        !Number.isSafeInteger(Number(v.price_toman)) || Number(v.price_toman) < 0 ||
        !Number.isSafeInteger(Number(v.stock)) || Number(v.stock) < 0 ||
        (v.option_kind !== "whole" && (!Number.isInteger(Number(v.package_quantity)) || Number(v.package_quantity) < 1))) return false;
  }
  return true;
}
async function saveVariants(client: any, productId: number, variants: any[]) {
  const savedIds: number[] = [];
  for (const v of variants) {
    const values = [v.category_id, v.sale_type, String(v.label).trim(), Number(v.price_toman), Number(v.stock),
      v.option_kind === "whole" ? null : Number(v.package_quantity), v.is_active !== false, v.option_kind];
    if (v.id) {
      const result = await client.query(
        `UPDATE product_variants SET category_id=$1,sale_type=$2,label=$3,price_toman=$4,stock=$5,package_quantity=$6,is_active=$7,option_kind=$8,updated_at=NOW()
         WHERE id=$9 AND product_id=$10 RETURNING id`, [...values, Number(v.id), productId]);
      if (result.rows[0]?.id) savedIds.push(Number(result.rows[0].id));
    } else {
      const result = await client.query(
        `INSERT INTO product_variants (category_id,sale_type,label,price_toman,stock,package_quantity,is_active,option_kind,product_id)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9) RETURNING id`, [...values, productId]);
      if (result.rows[0]?.id) savedIds.push(Number(result.rows[0].id));
    }
  }
  return savedIds;
}

export async function GET() {
  if (!(await authorized())) return NextResponse.json({ error: "دسترسی غیرمجاز" }, { status: 401 });
  const result = await db.query(`
    SELECT p.id,p.name,p.slug,p.description,p.image_url,p.is_active,p.category_id,
      COALESCE((SELECT json_agg(json_build_object('id',pc.category_id,'name',cat.name) ORDER BY pc.sort_order,cat.name)
        FROM product_categories pc JOIN categories cat ON cat.id=pc.category_id WHERE pc.product_id=p.id),
        '[]'::json) AS categories,
      COALESCE((SELECT json_agg(json_build_object('id',v.id,'category_id',v.category_id,'sale_type',v.sale_type,'option_kind',v.option_kind,'label',v.label,
        'price_toman',v.price_toman,'stock',v.stock,'package_quantity',v.package_quantity,'is_active',v.is_active)
        ORDER BY v.id) FROM product_variants v WHERE v.product_id=p.id),'[]'::json) AS variants
    FROM products p ORDER BY p.sort_order,p.id DESC
  `);
  return NextResponse.json({ products: result.rows });
}

export async function POST(request: Request) {
  if (!(await authorized())) return NextResponse.json({ error: "دسترسی غیرمجاز" }, { status: 401 });
  let body: any; try { body=await request.json(); } catch { return NextResponse.json({error:"درخواست نامعتبر است."},{status:400}); }
  const name=String(body.name||"").trim(), categoryIds=normalizeCategories(body), variants=normalizeVariants(Array.isArray(body.variants)?body.variants:[]);
  if (!name || !categoryIds.length || variants.some(v=>!categoryIds.includes(v.category_id)) || !validateVariants(variants)) return NextResponse.json({error:"نام و حداقل یک دسته لازم است؛ قیمت و موجودی گزینه‌ها را هم بررسی کن."},{status:400});
  const client=await db.connect();
  try {
    await client.query("BEGIN");
    const slug=`product-${Date.now()}-${Math.floor(Math.random()*10000)}`;
    const product=await client.query(`INSERT INTO products(category_id,name,slug,description,image_url,is_active)
      VALUES($1,$2,$3,$4,$5,$6) RETURNING id`,
      [categoryIds[0],name,slug,String(body.description||""),body.image_url?String(body.image_url):null,Boolean(body.is_active)]);
    const id=Number(product.rows[0].id);
    for (const categoryId of categoryIds) await client.query(
      "INSERT INTO product_categories(product_id,category_id) VALUES($1,$2) ON CONFLICT DO NOTHING",[id,categoryId]);
    await saveVariants(client,id,variants);
    await client.query("COMMIT"); return NextResponse.json({ok:true,id});
  } catch { await client.query("ROLLBACK"); return NextResponse.json({error:"ثبت محصول انجام نشد."},{status:500}); }
  finally { client.release(); }
}

export async function PUT(request: Request) {
  if (!(await authorized())) return NextResponse.json({error:"دسترسی غیرمجاز"},{status:401});
  let body:any; try {body=await request.json();} catch {return NextResponse.json({error:"درخواست نامعتبر است."},{status:400});}
  const id=Number(body.id),name=String(body.name||"").trim(),categoryIds=normalizeCategories(body),variants=normalizeVariants(Array.isArray(body.variants)?body.variants:[]);
  if (!Number.isSafeInteger(id)||!name||!categoryIds.length||variants.some(v=>!categoryIds.includes(v.category_id))||!validateVariants(variants)) return NextResponse.json({error:"اطلاعات محصول یا گزینه‌های فروش معتبر نیست."},{status:400});
  const client=await db.connect();
  try {
    await client.query("BEGIN");
    const updated=await client.query(`UPDATE products SET category_id=$1,name=$2,description=$3,image_url=$4,is_active=$5,updated_at=NOW()
      WHERE id=$6 RETURNING id`,[categoryIds[0],name,String(body.description||""),body.image_url?String(body.image_url):null,Boolean(body.is_active),id]);
    if(!updated.rowCount){await client.query("ROLLBACK");return NextResponse.json({error:"محصول پیدا نشد."},{status:404});}
    await client.query("DELETE FROM product_categories WHERE product_id=$1",[id]);
    for (const categoryId of categoryIds) await client.query("INSERT INTO product_categories(product_id,category_id) VALUES($1,$2)",[id,categoryId]);
    const retainedIds = await saveVariants(client,id,variants);
    if (retainedIds.length) await client.query("DELETE FROM product_variants WHERE product_id=$1 AND NOT (id = ANY($2::bigint[]))", [id, retainedIds]);
    else await client.query("DELETE FROM product_variants WHERE product_id=$1", [id]);
    await client.query("COMMIT"); return NextResponse.json({ok:true});
  } catch {await client.query("ROLLBACK");return NextResponse.json({error:"ویرایش محصول انجام نشد."},{status:500});}
  finally {client.release();}
}

export async function DELETE(request: Request) {
  if (!(await authorized())) return NextResponse.json({error:"دسترسی غیرمجاز"},{status:401});
  const {id}=await request.json().catch(()=>({}));
  if(!Number.isSafeInteger(Number(id)))return NextResponse.json({error:"شناسه محصول معتبر نیست."},{status:400});
  await db.query("DELETE FROM products WHERE id=$1",[Number(id)]);return NextResponse.json({ok:true});
}
