"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email,setEmail]=useState(""); const [password,setPassword]=useState("");
  const [message,setMessage]=useState(""); const [busy,setBusy]=useState(false);
  async function submit(e:React.FormEvent) {
    e.preventDefault(); setBusy(true); setMessage("");
    const response=await fetch("/api/admin/login",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({email,password})});
    const data=await response.json(); setBusy(false);
    if(!response.ok){setMessage(data.error||"ورود انجام نشد.");return;}
    router.replace("/admin");
  }
  return <main dir="rtl" style={{minHeight:"100vh",display:"grid",placeItems:"center",background:"#f7f2eb",padding:24}}>
    <form onSubmit={submit} style={{width:"100%",maxWidth:420,background:"#fffdf9",padding:32,borderRadius:22,border:"1px solid #e8ded2"}}>
      <p style={{color:"#9b7664",letterSpacing:2}}>MARY’S BAKERY</p><h1 style={{fontSize:28,color:"#4b382e"}}>ورود مدیریت</h1>
      <label>ایمیل</label><input required type="email" value={email} onChange={e=>setEmail(e.target.value)} autoComplete="username" style={field}/>
      <label>رمز عبور</label><input required type="password" value={password} onChange={e=>setPassword(e.target.value)} autoComplete="current-password" style={field}/>
      {message&&<p role="alert" style={{color:"#a33"}}>{message}</p>}
      <button disabled={busy} style={button}>{busy?"در حال ورود...":"ورود به پنل"}</button>
      <p style={{marginTop:18,fontSize:13,color:"#817064"}}>اولین‌بار وارد پنل می‌شوید؟ <a href="/admin/setup" style={{color:"#80624e",textDecoration:"underline"}}>ساخت حساب مدیریت</a></p>
    </form>
  </main>;
}
const field:React.CSSProperties={display:"block",width:"100%",boxSizing:"border-box",margin:"8px 0 18px",padding:13,border:"1px solid #d9cbbd",borderRadius:10,background:"#fff",font:"inherit"};
const button:React.CSSProperties={width:"100%",padding:14,border:0,borderRadius:10,background:"#62503f",color:"white",font:"inherit",cursor:"pointer"};
