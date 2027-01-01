const categories = [
  { name: "کیک‌ها", slug: "cakes" },
  { name: "شیرینی تر", slug: "cream-sweets" },
  { name: "شیرینی خشک", slug: "dry-sweets" },
  { name: "کوکی‌ها", slug: "cookies" },
  { name: "نان و محصولات صبحانه", slug: "breads-breakfast" },
  { name: "مناسبتی و هدیه", slug: "occasions-gifts" },
  { name: "رژیمی", slug: "diet" },
];

export default function Home() {
  return (
    <main>
      <header style={{ background: "#fffdf9", borderBottom: "1px solid var(--line)" }}>
        <div style={{ maxWidth: 1120, margin: "auto", padding: "20px 24px", display: "flex", justifyContent: "space-between", alignItems: "center", gap: 20 }}>
          <a href="#" style={{ fontSize: 24, fontWeight: 700, letterSpacing: "-1px" }}>ماری</a>
          <nav style={{ display: "flex", gap: 22, color: "var(--muted)", fontSize: 14 }}>
            <a href="#categories">دسته‌بندی‌ها</a><a href="#story">داستان ما</a><a href="#contact">ارتباط با ما</a>
          </nav>
          <button style={{ border: "1px solid var(--line)", background: "white", borderRadius: 999, padding: "10px 18px", color: "var(--ink)" }}>سبد خرید</button>
        </div>
      </header>

      <section style={{ maxWidth: 1120, margin: "auto", padding: "86px 24px 76px", display: "grid", gridTemplateColumns: "1.1fr .9fr", gap: 48, alignItems: "center" }}>
        <div>
          <p style={{ color: "#9b7664", marginBottom: 18 }}>شیرینی‌های خانگی، با عطر و حال خانه</p>
          <h1 style={{ fontSize: "clamp(38px, 6vw, 64px)", lineHeight: 1.45, margin: "0 0 22px", fontWeight: 500 }}>طعم شیرینِ<br/>خاطره‌های ماندگار</h1>
          <p style={{ color: "var(--muted)", lineHeight: 2.2, maxWidth: 490 }}>با عشق و دقت آماده می‌کنیم؛ برای لحظه‌های روزمره، دورهمی‌های گرم و هدیه‌هایی از جنس مهر.</p>
          <a href="#categories" style={{ display: "inline-block", marginTop: 18, background: "#5b4639", color: "white", padding: "14px 26px", borderRadius: 999 }}>دیدن محصولات</a>
        </div>
        <div style={{ minHeight: 330, borderRadius: 220, background: "linear-gradient(145deg, #ead8cf, #f3e9df 55%, #d8c0ae)", display: "grid", placeItems: "center", padding: 32, textAlign: "center" }}>
          <div style={{ border: "1px solid #fff9", borderRadius: 200, width: "100%", minHeight: 270, display: "grid", placeContent: "center", color: "#6d5142" }}>
            <span style={{ fontSize: 58 }}>❀</span><strong style={{ fontSize: 26, fontWeight: 500 }}>ماری</strong><small style={{ marginTop: 10 }}>شیرینیِ دست‌سازِ خانه</small>
          </div>
        </div>
      </section>

      <section id="categories" style={{ background: "#fffdf9", padding: "64px 24px" }}>
        <div style={{ maxWidth: 1120, margin: "auto" }}>
          <p style={{ color: "#9b7664", textAlign: "center" }}>انتخابی برای هر سلیقه</p>
          <h2 style={{ textAlign: "center", fontSize: 32, fontWeight: 500, margin: "8px 0 34px" }}>دسته‌بندی محصولات</h2>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: 14 }}>
            {categories.map((category, index) => <a key={category.slug} href={`/products/${category.slug}`} style={{ background: index % 2 ? "#f7f0e9" : "#f2e6df", borderRadius: 18, minHeight: 116, display: "grid", placeItems: "center", padding: 18, fontSize: 18 }}>{category.name}</a>)}
          </div>
        </div>
      </section>

      <section id="story" style={{ maxWidth: 820, margin: "auto", padding: "70px 24px", textAlign: "center", lineHeight: 2.2 }}>
        <h2 style={{ fontSize: 30, fontWeight: 500 }}>از آشپزخانه‌ی ما تا لحظه‌های شیرین شما</h2>
        <p style={{ color: "var(--muted)" }}>ماری، فروشگاه آنلاین شیرینی‌های خانگی؛ با سفارش‌های روزانه و پذیرش سفارش‌های مناسبتی از چند روز قبل.</p>
      </section>
      <footer id="contact" style={{ background: "#4b392f", color: "#fff8f1", padding: "28px 24px", textAlign: "center" }}>· تهران، نارمک · سفارش شیرینی خانگی</footer>
    </main>
  );
}
// Mari brand update
