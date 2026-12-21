import { products } from "../../../data/products";
import Link from "next/link";

const categoryNames: Record<string, string> = {
  "dry-sweets": "شیرینی خشک",
  cookies: "کوکی و کلوچه",
  cakes: "کیک",
  occasions: "شیرینی مناسبتی",
  "gift-boxes": "باکس و پک هدیه",
  "cream-sweets": "شیرینی تر",
  diet: "رژیمی",
};

export default async function CategoryPage({
  params,
}: {
  params: Promise<{ category: string }>;
}) {
  const { category } = await params;

  const categoryName = categoryNames[category];

  if (!categoryName) {
    return <main>دسته‌بندی موردنظر پیدا نشد.</main>;
  }

  const categoryProducts = products.filter(
    (product) => product.category === category
  );

  return (
    <main dir="rtl" style={{ maxWidth: 1120, margin: "auto", padding: 24 }}>
      <Link href="/" style={{ color: "#806b5d" }}>
        بازگشت به صفحه اصلی
      </Link>

      <h1 style={{ fontSize: 32, margin: "32px 0 12px" }}>
        {categoryName}
      </h1>

      <p style={{ color: "#777", marginBottom: 32 }}>
        محصولات این دسته‌بندی در مگی
      </p>

      {categoryProducts.length === 0 ? (
        <p>در حال حاضر محصولی در این دسته‌بندی ثبت نشده است.</p>
      ) : (
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
            gap: 20,
          }}
        >
          {categoryProducts
            .filter((product) => product.isActive)
            .map((product) => (
              <article
                key={product.id}
                style={{
                  border: "1px solid #eee4dc",
                  borderRadius: 16,
                  padding: 18,
                }}
              >
                <h2 style={{ fontSize: 20 }}>{product.name}</h2>

                <p style={{ color: "#777", lineHeight: 2 }}>
                  {product.description}
                </p>

                <p>
                  قیمت: {product.price.toLocaleString("fa-IR")} تومان
                </p>

                <p>موجودی: {product.stock}</p>
              </article>
            ))}
        </div>
      )}
    </main>
  );
}
