"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

type Kind = "whole" | "slice" | "weight" | "count";
type Variant = { id?:number; category_id:number; option_kind:Kind; sale_type:"single"|"package"; label:string; price_toman:string|number; stock:string|number; package_quantity?:string|number|null; is_active?:boolean };
type Product = { id:number; name:string; category_id:number; categories:{id:number;name:string}[]; description:string; image_url:string|null; is_active:boolean; variants:Variant[] };
type Category = { id:number; name:string };
const labels:Record<Kind,string>={whole:"کامل / تکی",slice:"اسلایسی",weight:"وزنی",count:"تعدادی"};
const emptyVariant=(kind:Kind="whole",categoryId:number):Variant=>({category_id:categoryId,option_kind:kind,sale_type:kind==="whole"?"single":"package",label:labels[kind],price_toman:"",stock:"0",package_quantity:kind==="whole"?null:kind==="slice"?4:"",is_active:true});
const inputStyle:React.CSSProperties={width:"100%",boxSizing:"border-box",padding:11,border:"1px solid #d9cbbd",borderRadius:9,background:"#fff",font:"inherit",marginTop:6};
const card:React.CSSProperties={background:"#fffdf9",border:"1px solid #e8ded2",borderRadius:16,padding:18};

export default function AdminPage(){
 const router=useRouter();
 const [products,setProducts]=useState<Product[]>([]),[categories,setCategories]=useState<Category[]>([]);
 const [editing,setEditing]=useState<number|null>(null),[name,setName]=useState(""),[categoryIds,setCategoryIds]=useState<number[]>([]);
 const [description,setDescription]=useState(""),[imageUrl,setImageUrl]=useState(""),[active,setActive]=useState(false);
 const [variants,setVariants]=useState<Variant[]>([]),[message,setMessage]=useState(""),[busy,setBusy]=useState(false);
 async function load(){const [p,c]=await Promise.all([fetch("/api/admin/products"),fetch("/api/categories")]);if(p.status===401){router.replace("/admin/login");return;}const pd=await p.json();setProducts(pd.products||[]);if(c.ok){const cd=await c.json();setCategories(cd.categories||[]);}}
 useEffect(()=>{load();},[]);
 function reset(){setEditing(null);setName("");setCategoryIds([]);setDescription("");setImageUrl("");setActive(false);setVariants([]);setMessage("");}
 function edit(p:Product){setEditing(p.id);setName(p.name);setCategoryIds(p.categories?.map(c=>c.id)??[p.category_id]);setDescription(p.description||"");setImageUrl(p.image_url||"");setActive(p.is_active);setVariants((p.variants||[]).map(v=>({...v,option_kind:v.option_kind|| (v.sale_type==="single"?"whole":"count"),price_toman:String(v.price_toman),stock:String(v.stock),package_quantity:v.package_quantity==null?"":String(v.package_quantity)})));setMessage("");window.scrollTo({top:0,behavior:"smooth"});}
 function addVariantForCategory(kind:Kind,categoryId:number){setVariants(old=>[...old,emptyVariant(kind,categoryId)]);}
 function changeVariant(i:number,key:string,value:string){setVariants(old=>old.map((v,n)=>{if(n!==i)return v;const next={...v,[key]:value};if(key==="option_kind"){const kind=value as Kind;next.option_kind=kind;next.sale_type=kind==="whole"?"single":"package";next.label=labels[kind];next.package_quantity=kind==="whole"?null:kind==="slice"?4:"";}return next;}));}
 async function save(e:React.FormEvent){e.preventDefault();setBusy(true);setMessage("");const payload={id:editing,name,category_ids:categoryIds,description,image_url:imageUrl,is_active:active,variants:variants.map(v=>({...v,category_id:Number(v.category_id),price_toman:Number(v.price_toman),stock:Number(v.stock),sale_type:v.option_kind==="whole"?"single":"package",package_quantity:v.option_kind==="whole"?null:Number(v.package_quantity)}))};try{const response=await fetch("/api/admin/products",{method:editing?"PUT":"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(payload)});const data=await response.json();if(!response.ok){setMessage(data.error||"ذخیره انجام نشد.");return;}reset();await load();setMessage("محصول با موفقیت ذخیره شد.");}catch{setMessage("ارتباط با سرور برقرار نشد.");}finally{setBusy(false);}}
 async function remove(id:number){if(!confirm("این محصول حذف شود؟"))return;const r=await fetch("/api/admin/products",{method:"DELETE",headers:{"Content-Type":"application/json"},body:JSON.stringify({id})});if(r.ok)load();}
 async function logout(){await fetch("/api/admin/logout",{method:"POST"});router.replace("/admin/login");}
 return <main dir="rtl" style={{minHeight:"100vh",background:"#f7f2eb",padding:"28px 18px 70px",color:"#4b382e"}}><div style={{maxWidth:1100,margin:"auto"}}>
 <header style={{display:"flex",justifyContent:"space-between",alignItems:"center",gap:12,flexWrap:"wrap",marginBottom:26}}><div><p style={{color:"#9b7664",letterSpacing:2,marginBottom:4}}>MARY’S BAKERY</p><h1 style={{fontSize:30,margin:0}}>پنل مدیریت</h1><p style={{color:"#7d6b5d"}}>مدیریت محصولات و موجودی فروشگاه</p></div><div style={{display:"flex",gap:8,flexWrap:"wrap"}}><a href="/admin/site-editor" style={{padding:"10px 16px",borderRadius:9,background:"#62503f",color:"#fff",textDecoration:"none"}}>ویرایش تصویری سایت</a><button onClick={logout} style={{padding:"10px 16px",border:"1px solid #d9cbbd",borderRadius:9,background:"#fffdf9",font:"inherit"}}>خروج</button></div></header>
 <form onSubmit={save} style={{...card,marginBottom:24}}>
 <h2 style={{fontSize:21,marginTop:0}}>{editing?"ویرایش محصول":"افزودن محصول جدید"}</h2>
 <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(220px,1fr))",gap:14}}>
 <label>نام محصول<input required value={name} onChange={e=>setName(e.target.value)} style={inputStyle}/></label>
 <label>آدرس عکس (اختیاری)<input value={imageUrl} onChange={e=>setImageUrl(e.target.value)} placeholder="https://..." style={inputStyle}/></label>
 </div>
 <fieldset style={{border:"1px solid #e8ded2",borderRadius:12,padding:14,marginTop:16}}><legend>دسته‌بندی‌ها (امکان انتخاب چند مورد)</legend><div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(170px,1fr))",gap:10}}>{categories.map(c=><label key={c.id} style={{display:"flex",alignItems:"center",gap:8}}><input type="checkbox" checked={categoryIds.includes(c.id)} onChange={e=>setCategoryIds(old=>e.target.checked?[...old,c.id]:old.filter(id=>id!==c.id))}/>{c.name}</label>)}</div></fieldset>
 <label style={{display:"block",marginTop:14}}>توضیحات<textarea value={description} onChange={e=>setDescription(e.target.value)} rows={3} style={inputStyle}/></label>
 <label style={{display:"flex",alignItems:"center",gap:8,marginTop:14}}><input type="checkbox" checked={active} onChange={e=>setActive(e.target.checked)}/> نمایش محصول در سایت</label>
 <h3 style={{fontSize:17,marginBottom:8}}>گزینه‌های فروش</h3><p style={{fontSize:13,color:"#7d6b5d"}}>اگر قیمت یا موجودی هنوز مشخص نیست، فعلاً گزینه فروش اضافه نکن؛ محصول به‌صورت پیش‌نویس ذخیره می‌شود.</p>
 {variants.map((v,i)=><div key={v.id??i} style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(135px,1fr))",gap:10,padding:12,background:"#f8f3ed",borderRadius:12,marginBottom:10}}>
 <label>نوع گزینه<select value={v.option_kind} onChange={e=>changeVariant(i,"option_kind",e.target.value)} style={inputStyle}>{Object.entries(labels).map(([k,l])=><option key={k} value={k}>{l}</option>)}</select></label>
 <label>دستهٔ این گزینه<select required value={v.category_id} onChange={e=>setVariants(old=>old.map((x,n)=>n===i?({...x,category_id:Number(e.target.value)}):x))} style={inputStyle}>{categories.filter(c=>categoryIds.includes(c.id)).map(c=><option key={c.id} value={c.id}>{c.name}</option>)}</select></label>
 <label>عنوان نمایش<input required value={v.label} onChange={e=>changeVariant(i,"label",e.target.value)} style={inputStyle}/></label>
 {v.option_kind!=="whole"&&<label>{v.option_kind==="slice"?"تعداد اسلایس":v.option_kind==="weight"?"وزن (گرم)":"تعداد در بسته"}<input required type="number" min="1" value={v.package_quantity??""} onChange={e=>changeVariant(i,"package_quantity",e.target.value)} style={inputStyle}/></label>}
 <label>قیمت (تومان)<input required type="number" min="0" value={v.price_toman} onChange={e=>changeVariant(i,"price_toman",e.target.value)} style={inputStyle}/></label>
 <label>موجودی<input required type="number" min="0" value={v.stock} onChange={e=>changeVariant(i,"stock",e.target.value)} style={inputStyle}/></label>
 <label style={{display:"flex",alignItems:"center",gap:7,marginTop:20}}><input type="checkbox" checked={v.is_active!==false} onChange={e=>setVariants(old=>old.map((x,n)=>n===i?({...x,is_active:e.target.checked}):x))}/> فعال</label>
 <button type="button" onClick={()=>setVariants(old=>old.filter((_,n)=>n!==i))} style={{border:0,background:"transparent",color:"#9b4c40",cursor:"pointer"}}>حذف گزینه</button></div>)}
 <div style={{display:"grid",gap:14,marginTop:12}}>
 {categoryIds.map(categoryId=>{const category=categories.find(c=>c.id===categoryId);if(!category)return null;return <section key={categoryId} style={{border:"1px solid #e8ded2",borderRadius:12,padding:14}}>
 <strong>گزینه‌های فروش در دستهٔ {category.name}</strong>
 <p style={{fontSize:13,color:"#7d6b5d"}}>قیمت و موجودی این دسته مستقل از دسته‌های دیگر ذخیره می‌شود.</p>
 <div style={{display:"flex",gap:8,flexWrap:"wrap"}}>{(Object.keys(labels) as Kind[]).map(k=><button key={k} type="button" onClick={()=>addVariantForCategory(k,categoryId)} style={{padding:"8px 11px",border:"1px solid #d9cbbd",borderRadius:9,background:"#fff",font:"inherit"}}>افزودن {labels[k]}</button>)}</div>
 </section>;})}
 </div>
 {message&&<p role="status" style={{color:message.includes("موفقیت")?"#34734c":"#a33"}}>{message}</p>}
 <div style={{display:"flex",gap:10,marginTop:18}}><button disabled={busy} style={{padding:"12px 22px",border:0,borderRadius:9,background:"#62503f",color:"#fff",font:"inherit"}}>{busy?"در حال ذخیره...":"ذخیره محصول"}</button>{editing&&<button type="button" onClick={reset} style={{padding:"12px 18px",border:"1px solid #d9cbbd",borderRadius:9,background:"#fff",font:"inherit"}}>انصراف</button>}</div>
 </form>
 <section style={card}><h2 style={{fontSize:21,marginTop:0}}>محصولات ثبت‌شده ({products.length})</h2>{products.length===0?<p style={{color:"#7d6b5d"}}>هنوز محصولی ثبت نشده است.</p>:<div style={{display:"grid",gap:10}}>{products.map(p=><article key={p.id} style={{display:"flex",justifyContent:"space-between",alignItems:"center",gap:12,flexWrap:"wrap",padding:13,borderBottom:"1px solid #eee4dc"}}><div><strong>{p.name}</strong><div style={{fontSize:13,color:"#7d6b5d",marginTop:5}}>{p.categories?.map(c=>c.name).join("، ")||"بدون دسته"} · {p.is_active?"فعال":"پیش‌نویس"} · {p.variants.length} گزینه فروش</div></div><div style={{display:"flex",gap:8}}><button onClick={()=>edit(p)} style={{padding:"8px 12px",border:"1px solid #d9cbbd",borderRadius:8,background:"#fff",font:"inherit"}}>ویرایش</button><button onClick={()=>remove(p.id)} style={{padding:"8px 12px",border:"1px solid #e3c7c0",borderRadius:8,background:"#fff",color:"#9b4c40",font:"inherit"}}>حذف</button></div></article>)}</div>}</section>
 </div></main>;
}
