"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

type SectionKey = "hero" | "categories" | "story" | "footer";
type Draft = {
  heroEyebrow: string;
  heroTitle: string;
  heroDescription: string;
  heroButton: string;
  heroImage: string;
  storyTitle: string;
  storyText: string;
  footerText: string;
  background: string;
  accent: string;
};
const initialDraft: Draft = {
  heroEyebrow: "شیرینی‌های خانگی، با عطر و حال خانه",
  heroTitle: "طعم شیرینِ\nخاطره‌های ماندگار",
  heroDescription: "با عشق و دقت آماده می‌کنیم؛ برای لحظه‌های روزمره، دورهمی‌های گرم و هدیه‌هایی از جنس مهر.",
  heroButton: "دیدن محصولات",
  heroImage: "",
  storyTitle: "از آشپزخانه‌ی ما تا لحظه‌های شیرین شما",
  storyText: "ماری، فروشگاه آنلاین شیرینی‌های خانگی؛ با سفارش‌های روزانه و پذیرش سفارش‌های مناسبتی از چند روز قبل.",
  footerText: "تهران، نارمک · سفارش شیرینی خانگی",
  background: "#fffdf9",
  accent: "#5b4639",
};
const sections: { key: SectionKey; title: string; description: string }[] = [
  { key: "hero", title: "بخش آغازین", description: "عنوان اصلی، توضیحات، دکمه و تصویر" },
  { key: "categories", title: "دسته‌بندی محصولات", description: "نمایش دسته‌بندی‌های فروشگاه" },
  { key: "story", title: "داستان ماری", description: "معرفی کوتاه برند" },
  { key: "footer", title: "پاورقی سایت", description: "متن انتهای صفحه" },
];
const categories = ["کیک‌ها", "شیرینی تر", "شیرینی خشک", "کوکی‌ها", "نان و محصولات صبحانه", "مناسبتی و هدیه", "رژیمی"];
const fieldStyle: React.CSSProperties = { width: "100%", boxSizing: "border-box", border: "1px solid #d9cbbd", borderRadius: 9, padding: 10, marginTop: 6, font: "inherit", background: "#fff" };

export default function SiteEditorPage() {
  const router = useRouter();
  const [draft, setDraft] = useState<Draft>(initialDraft);
  const [selected, setSelected] = useState<SectionKey>("hero");
  const [mobile, setMobile] = useState(false);
  const [notice, setNotice] = useState("");
  const [visible, setVisible] = useState<Record<SectionKey, boolean>>({ hero: true, categories: true, story: true, footer: true });

  useEffect(() => {
    fetch("/api/admin/products").then((r) => {
      if (r.status === 401) router.replace("/admin/login");
    }).catch(() => setNotice("بررسی دسترسی انجام نشد."));
  }, [router]);

  function update<K extends keyof Draft>(key: K, value: Draft[K]) {
    setDraft((current) => ({ ...current, [key]: value }));
    setNotice("پیش‌نمایش به‌روزرسانی شد؛ هنوز ذخیره یا منتشر نشده است.");
  }
  function moveSection(key: SectionKey, direction: -1 | 1) {
    const order = sections.map((section) => section.key);
    const index = order.indexOf(key);
    const next = index + direction;
    if (next < 0 || next >= order.length) return;
    [order[index], order[next]] = [order[next], order[index]];
    setSectionOrder(order);
  }
  const [sectionOrder, setSectionOrder] = useState<SectionKey[]>(["hero", "categories", "story", "footer"]);
  const selectedTitle = sections.find((section) => section.key === selected)?.title;

  return (
    <main dir="rtl" style={{ minHeight: "100vh", background: "#f3eee7", color: "#49382e", padding: 18 }}>
      <div style={{ maxWidth: 1500, margin: "auto" }}>
        <header style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, flexWrap: "wrap", marginBottom: 18 }}>
          <div>
            <a href="/admin" style={{ color: "#806957", textDecoration: "none" }}>← بازگشت به پنل مدیریت</a>
            <h1 style={{ margin: "10px 0 4px", fontSize: 27 }}>ویرایشگر تصویری سایت</h1>
            <p style={{ margin: 0, color: "#806f61", fontSize: 13 }}>تغییرات را زنده ببین؛ این نسخه فعلاً پیش‌نمایش محلی است.</p>
          </div>
          <div style={{ display: "flex", gap: 8 }}>
            <button onClick={() => setMobile(false)} style={{ ...fieldStyle, width: "auto", margin: 0, background: mobile ? "#fff" : "#5b4639", color: mobile ? "#49382e" : "#fff" }}>نمای دسکتاپ</button>
            <button onClick={() => setMobile(true)} style={{ ...fieldStyle, width: "auto", margin: 0, background: mobile ? "#5b4639" : "#fff", color: mobile ? "#fff" : "#49382e" }}>نمای موبایل</button>
          </div>
        </header>

        <div style={{ display: "grid", gridTemplateColumns: "minmax(220px, 0.75fr) minmax(320px, 2fr) minmax(250px, 0.9fr)", gap: 14, alignItems: "start" }}>
          <aside style={{ background: "#fffdf9", border: "1px solid #e5dbd0", borderRadius: 14, padding: 14 }}>
            <h2 style={{ fontSize: 17, marginTop: 0 }}>بخش‌های صفحه</h2>
            {sectionOrder.map((key, index) => {
              const section = sections.find((item) => item.key === key)!;
              return <div key={key} style={{ border: selected === key ? "1px solid #9b7664" : "1px solid #eee5dc", background: selected === key ? "#f7eee8" : "#fff", borderRadius: 10, padding: 10, marginBottom: 8 }}>
                <button onClick={() => setSelected(key)} style={{ border: 0, background: "transparent", width: "100%", textAlign: "right", color: "inherit", font: "inherit", cursor: "pointer", fontWeight: 600 }}>{section.title}</button>
                <p style={{ fontSize: 11, color: "#867466", margin: "5px 0 8px" }}>{section.description}</p>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <span style={{ fontSize: 11, color: visible[key] ? "#39734d" : "#a04b43" }}>{visible[key] ? "نمایش داده می‌شود" : "مخفی"}</span>
                  <div style={{ display: "flex", gap: 4 }}>
                    <button aria-label="انتقال به بالا" disabled={index === 0} onClick={() => moveSection(key, -1)} style={{ border: "1px solid #e2d7cb", background: "#fff", borderRadius: 6, padding: "3px 7px" }}>↑</button>
                    <button aria-label="انتقال به پایین" disabled={index === sectionOrder.length - 1} onClick={() => moveSection(key, 1)} style={{ border: "1px solid #e2d7cb", background: "#fff", borderRadius: 6, padding: "3px 7px" }}>↓</button>
                    <button onClick={() => setVisible((old) => ({ ...old, [key]: !old[key] }))} style={{ border: "1px solid #e2d7cb", background: "#fff", borderRadius: 6, padding: "3px 7px" }}>{visible[key] ? "پنهان" : "نمایش"}</button>
                  </div>
                </div>
              </div>;
            })}
            <p style={{ fontSize: 11, color: "#9a8170", lineHeight: 1.8 }}>در این مرحله ترتیب و نمایش بخش‌ها فقط در پیش‌نمایش تغییر می‌کند.</p>
          </aside>

          <section style={{ minWidth: 0 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
              <strong>پیش‌نمایش زنده</strong><span style={{ fontSize: 12, color: "#806f61" }}>{mobile ? "عرض موبایل" : "عرض دسکتاپ"}</span>
            </div>
            <div style={{ margin: "auto", width: mobile ? "min(100%, 390px)" : "100%", border: "1px solid #ddd0c3", borderRadius: 14, overflow: "hidden", background: draft.background, boxShadow: "0 8px 28px #4b392f12", transition: "width .2s" }}>
              <div style={{ padding: "16px 20px", display: "flex", justifyContent: "space-between", alignItems: "center", borderBottom: "1px solid #eee5dc", background: "#fffdf9" }}><b style={{ fontSize: 20 }}>ماری</b><span style={{ fontSize: 11, color: "#806f61" }}>دسته‌بندی‌ها　 داستان ما　 سبد خرید</span></div>
              {sectionOrder.map((key) => {
                if (!visible[key]) return null;
                if (key === "hero") return <section key={key} onClick={() => setSelected("hero")} style={{ cursor: "pointer", padding: mobile ? "42px 20px" : "60px 34px", display: "grid", gridTemplateColumns: mobile ? "1fr" : "1.1fr .9fr", gap: 22, alignItems: "center", outline: selected === "hero" ? "2px solid #b58d76" : "none", outlineOffset: -2 }}>
                  <div><p style={{ color: "#9b7664", fontSize: 12 }}>{draft.heroEyebrow}</p><h2 style={{ fontSize: mobile ? 34 : 43, fontWeight: 500, lineHeight: 1.5, whiteSpace: "pre-line", margin: "12px 0" }}>{draft.heroTitle}</h2><p style={{ color: "#806f61", fontSize: 13, lineHeight: 2 }}>{draft.heroDescription}</p><span style={{ display: "inline-block", background: draft.accent, color: "#fff", borderRadius: 30, padding: "10px 18px", fontSize: 12 }}>{draft.heroButton}</span></div>
                  <div style={{ minHeight: mobile ? 160 : 220, borderRadius: 150, background: draft.heroImage ? `center/cover url("${draft.heroImage}")` : "linear-gradient(145deg,#ead8cf,#f3e9df 55%,#d8c0ae)", display: "grid", placeItems: "center", color: "#6d5142" }}>{draft.heroImage ? "" : <span style={{ fontSize: 42 }}>❀</span>}</div>
                </section>;
                if (key === "categories") return <section key={key} onClick={() => setSelected("categories")} style={{ padding: 25, background: "#fffdf9", outline: selected === "categories" ? "2px solid #b58d76" : "none", outlineOffset: -2, cursor: "pointer" }}><p style={{ textAlign: "center", color: "#9b7664", fontSize: 12 }}>انتخابی برای هر سلیقه</p><h3 style={{ textAlign: "center", fontSize: 22, fontWeight: 500 }}>دسته‌بندی محصولات</h3><div style={{ display: "grid", gridTemplateColumns: mobile ? "1fr 1fr" : "repeat(3,1fr)", gap: 8 }}>{categories.map((name, i) => <div key={name} style={{ background: i % 2 ? "#f7f0e9" : "#f2e6df", borderRadius: 10, padding: 17, textAlign: "center", fontSize: 12 }}>{name}</div>)}</div></section>;
                if (key === "story") return <section key={key} onClick={() => setSelected("story")} style={{ padding: "42px 24px", textAlign: "center", outline: selected === "story" ? "2px solid #b58d76" : "none", outlineOffset: -2, cursor: "pointer" }}><h3 style={{ fontWeight: 500, fontSize: 21 }}>{draft.storyTitle}</h3><p style={{ color: "#806f61", fontSize: 13, lineHeight: 2 }}>{draft.storyText}</p></section>;
                return <footer key={key} onClick={() => setSelected("footer")} style={{ background: "#4b392f", color: "#fff8f1", padding: 20, textAlign: "center", fontSize: 12, outline: selected === "footer" ? "2px solid #b58d76" : "none", outlineOffset: -2, cursor: "pointer" }}>{draft.footerText}</footer>;
              })}
            </div>
          </section>

          <aside style={{ background: "#fffdf9", border: "1px solid #e5dbd0", borderRadius: 14, padding: 15 }}>
            <h2 style={{ fontSize: 17, marginTop: 0 }}>تنظیمات {selectedTitle}</h2>
            {selected === "hero" && <>
              <label>متن بالای عنوان<input value={draft.heroEyebrow} onChange={(e) => update("heroEyebrow", e.target.value)} style={fieldStyle} /></label>
              <label style={{ display: "block", marginTop: 12 }}>عنوان اصلی<textarea rows={3} value={draft.heroTitle} onChange={(e) => update("heroTitle", e.target.value)} style={fieldStyle} /></label>
              <label style={{ display: "block", marginTop: 12 }}>توضیحات<textarea rows={4} value={draft.heroDescription} onChange={(e) => update("heroDescription", e.target.value)} style={fieldStyle} /></label>
              <label style={{ display: "block", marginTop: 12 }}>متن دکمه<input value={draft.heroButton} onChange={(e) => update("heroButton", e.target.value)} style={fieldStyle} /></label>
              <label style={{ display: "block", marginTop: 12 }}>آدرس تصویر<input value={draft.heroImage} onChange={(e) => update("heroImage", e.target.value)} placeholder="https://..." style={fieldStyle} /></label>
            </>}
            {selected === "categories" && <p style={{ color: "#806f61", lineHeight: 2, fontSize: 13 }}>دسته‌بندی‌ها در حال حاضر از فهرست محصولات سایت خوانده می‌شوند. در نسخهٔ بعدی می‌توانی ترتیب و نمایش هر دسته را هم از این قسمت کنترل کنی.</p>}
            {selected === "story" && <>
              <label>عنوان<input value={draft.storyTitle} onChange={(e) => update("storyTitle", e.target.value)} style={fieldStyle} /></label>
              <label style={{ display: "block", marginTop: 12 }}>متن معرفی<textarea rows={6} value={draft.storyText} onChange={(e) => update("storyText", e.target.value)} style={fieldStyle} /></label>
            </>}
            {selected === "footer" && <label>متن پاورقی<textarea rows={4} value={draft.footerText} onChange={(e) => update("footerText", e.target.value)} style={fieldStyle} /></label>}
            <hr style={{ border: 0, borderTop: "1px solid #eee5dc", margin: "18px 0" }} />
            <h3 style={{ fontSize: 14 }}>رنگ‌های کلی پیش‌نمایش</h3>
            <label>پس‌زمینه<input type="color" value={draft.background} onChange={(e) => update("background", e.target.value)} style={{ ...fieldStyle, height: 42, padding: 4 }} /></label>
            <label style={{ display: "block", marginTop: 10 }}>رنگ دکمه<input type="color" value={draft.accent} onChange={(e) => update("accent", e.target.value)} style={{ ...fieldStyle, height: 42, padding: 4 }} /></label>
            <div style={{ background: "#f8f1e9", borderRadius: 9, padding: 10, marginTop: 16, fontSize: 12, lineHeight: 1.9, color: "#806f61" }}>ذخیره‌سازی و انتشار در این نمونه غیرفعال است تا تغییرات آزمایشی به دیتابیس مشترک سایت اصلی نرسد.</div>
            {notice && <p role="status" style={{ fontSize: 11, color: "#39734d", lineHeight: 1.8 }}>{notice}</p>}
            <button onClick={() => { setDraft(initialDraft); setNotice("پیش‌نمایش به حالت اولیه برگشت."); }} style={{ ...fieldStyle, cursor: "pointer" }}>بازگردانی پیش‌نمایش</button>
          </aside>
        </div>
      </div>
    </main>
  );
}
