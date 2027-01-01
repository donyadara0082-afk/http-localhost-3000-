"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function AdminSetupPage() {
  const router = useRouter();
  const [token, setToken] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault(); setBusy(true); setMessage("");
    const response = await fetch("/api/admin/setup", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ token, email, password }) });
    const data = await response.json();
    setBusy(false);
    if (!response.ok) { setMessage(data.error || "خطا در ساخت حساب"); return; }
    router.replace("/admin");
  }

  return <main dir="rtl" style={{ minHeight: "100vh", display: "grid", placeItems: "center", background: "#f7f2eb", padding: 24 }}>
    <form onSubmit={submit} style={{ width: "100%", maxWidth: 440, background: "#fffdf9", padding: 32, borderRadius: 22, border: "1px solid #e8ded2" }}>
      <p style={{ color: "#9b7664", letterSpacing: 2 }}>MARY’S BAKERY</p>
      <h1 style={{ fontSize: 26, color: "#4b382e" }}>ساخت حساب مدیریت</h1>
      <p style={{ color: "#76685e", lineHeight: 1.9 }}>این فرم فقط برای ساخت اولین حساب مدیریت و فقط یک‌بار فعال است.</p>
      <label>کد راه‌اندازی</label><input required value={token} onChange={e=>setToken(e.target.value)} autoComplete="off" style={field}/>
      <label>ایمیل مدیریت</label><input required type="email" value={email} onChange={e=>setEmail(e.target.value)} autoComplete="email" style={field}/>
      <label>رمز عبور (حداقل ۱۲ کاراکتر)</label><input required minLength={12} type="password" value={password} onChange={e=>setPassword(e.target.value)} autoComplete="new-password" style={field}/>
      {message && <p role="alert" style={{ color: "#a33" }}>{message}</p>}
      <button disabled={busy} style={button}>{busy ? "در حال ساخت..." : "ساخت حساب و ورود"}</button>
    </form>
  </main>;
}
const field: React.CSSProperties = { display:"block", width:"100%", boxSizing:"border-box", margin:"8px 0 18px", padding:13, border:"1px solid #d9cbbd", borderRadius:10, background:"#fff", font:"inherit" };
const button: React.CSSProperties = { width:"100%", padding:14, border:0, borderRadius:10, background:"#62503f", color:"white", font:"inherit", cursor:"pointer" };
