import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

type ProductRow = {
  id: string;
  name: string;
  description: string;
  image_url: string | null;
  sale_type: "single" | "package";
  label: string;
  price_toman: string;
  stock: number;
};

export default async function CategoryPage({
  params,
}: {
  params: Promise<{ category: string }>;
}) {
  const { category: slug } = await params;

  const categoryResult = await db.query(
    "SELECT id, name, description FROM categories WHERE slug = $1 AND is_active = TRUE LIMIT 1",
    [slug],
  );

  if (categoryResult.rowCount === 0) notFound();

  const category = categoryResult.rows[0];

  const result = await db.query(
    `SELECT p.id, p.name, p.description, p.image_url,
            v.sale_type, v.label, v.price_toman, v.stock
       FROM products p
       LEFT JOIN product_variants v ON v.product_id = p.id AND v.is_active = TRUE
      WHERE p.category_id = $1 AND p.is_active = TRUE
      ORDER BY p.sort_order, p.name, v.sale_type`,
    [category.id],
  );

  const products = result.rows as ProductRow[];

  return (
    <main dir="rtl" style={{ maxWidth: 1120, margin: "auto", padding: "32px 24px 80px" }}>
      <Link href="/" style={{ color: "#806b5d" }}>بازگشت به صفحه اصلی</Link>
      <header style={{ margin: "36px 0 30px" }}>
        <p style={{ color: "#9b7664", marginBottom: 8 }}>MARY’S BAKERY</p>
        <h1 style={{ fontSize: 34, fontWeight: 500, margin: 0 }}>{category.name}</h1>
        {category.description ? <p style={{ color: "#777", lineHeight: 2 }}>{category.description}</p> : null}
      </header>

      {products.length === 0 ? (
        <section style={{ background: "#fbf7f2", borderRadius: 18, padding: 30, textAlign: "center", color: "#75665d" }}>
          محصولات این دسته‌بندی به‌زودی اضافه می‌شوند.
        </section>
      ) : (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(230px, 1fr))", gap: 20 }}>
          {products.map((product) => (
            <article key={`${product.id}-${product.sale_type}`} style={{ border: "1px solid #eee4dc", borderRadius: 18, padding: 18, background: "#fffdf9" }}>
              {product.image_url ? <img src={product.image_url} alt={product.name} style={{ width: "100%", aspectRatio: "4 / 3", objectFit: "cover", borderRadius: 12 }} /> : (
                <div style={{ width: "100%", aspectRatio: "4 / 3", borderRadius: 12, background: "#f3ebe4", display: "grid", placeItems: "center", color: "#9b7664" }}>ماری</div>
              )}
              <h2 style={{ fontSize: 20, fontWeight: 500, margin: "16px 0 8px" }}>{product.name}</h2>
              {product.description ? <p style={{ color: "#777", lineHeight: 1.9, minHeight: 42 }}>{product.description}</p> : null}
              {product.sale_type ? (
                <div style={{ display: "flex", justifyContent: "space-between", gap: 12, alignItems: "center", marginTop: 14 }}>
                  <span style={{ color: "#75665d" }}>{product.label} · موجودی {product.stock}</span>
                  <strong>{Number(product.price_toman).toLocaleString("fa-IR")} تومان</strong>
                </div>
              ) : <p style={{ color: "#8b786c" }}>قیمت و موجودی به‌زودی اعلام می‌شود.</p>}
            </article>
          ))}
        </div>
      )}
    </main>
  );
}
