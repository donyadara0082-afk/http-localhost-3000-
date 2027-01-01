import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
export const dynamic = "force-dynamic";
type VariantRow = { id:string; option_kind:"whole"|"slice"|"weight"|"count"; label:string; price_toman:string; stock:number; package_quantity:number|null };
type ProductRow = { id:string; name:string; description:string; image_url:string|null; variant_id:string|null; option_kind:VariantRow["option_kind"]|null; label:string|null; price_toman:string|null; stock:number|null; package_quantity:number|null };
type Product = {id:string;name:string;description:string;image_url:string|null;variants:VariantRow[]};
export default async function CategoryPage({params}:{params:Promise<{category:string}>}){
 const {category:slug}=await params;
 const cr=await db.query("SELECT id,name,description FROM categories WHERE slug=$1 AND is_active=TRUE LIMIT 1",[slug]);
 if(cr.rowCount===0)notFound();const category=cr.rows[0];
 const result=await db.query(`SELECT p.id,p.name,p.description,p.image_url,v.id AS variant_id,v.option_kind,v.label,v.price_toman,v.stock,v.package_quantity
 FROM products p
 LEFT JOIN product_categories pc ON pc.product_id=p.id AND pc.category_id=$1
 LEFT JOIN product_variants v ON v.product_id=p.id AND v.category_id=$1 AND v.is_active=TRUE
 WHERE (pc.product_id IS NOT NULL OR (NOT EXISTS(SELECT 1 FROM product_categories x WHERE x.product_id=p.id) AND p.category_id=$1))
 AND p.is_active=TRUE
 ORDER BY p.sort_order,p.name,v.id`,[category.id]);
 const grouped=new Map<string,Product>();
 for(const row of result.rows as ProductRow[]){
  let product=grouped.get(row.id);
  if(!product){product={id:row.id,name:row.name,description:row.description,image_url:row.image_url,variants:[]};grouped.set(row.id,product);}
  if(row.variant_id)product.variants.push({id:row.variant_id,option_kind:row.option_kind!,label:row.label!,price_toman:row.price_toman!,stock:row.stock!,package_quantity:row.package_quantity});
 }
 const products=[...grouped.values()];
 return <main dir="rtl" style={{maxWidth:1120,margin:"auto",padding:"32px 24px 80px"}}>
 <Link href="/" style={{color:"#806b5d"}}>بازگشت به صفحه اصلی</Link>
 <header style={{margin:"36px 0 30px"}}><p style={{color:"#9b7664",marginBottom:8}}>MARY’S BAKERY</p><h1 style={{fontSize:34,fontWeight:500,margin:0}}>{category.name}</h1>{category.description?<p style={{color:"#777",lineHeight:2}}>{category.description}</p>:null}</header>
 {products.length===0?<section style={{background:"#fbf7f2",borderRadius:18,padding:30,textAlign:"center",color:"#75665d"}}>محصولات این دسته‌بندی به‌زودی اضافه می‌شوند.</section>:
 <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(230px,1fr))",gap:20}}>{products.map(p=><article key={p.id} style={{border:"1px solid #eee4dc",borderRadius:18,padding:18,background:"#fffdf9"}}>
 {p.image_url?<img src={p.image_url} alt={p.name} style={{width:"100%",aspectRatio:"4 / 3",objectFit:"cover",borderRadius:12}}/>:<div style={{width:"100%",aspectRatio:"4 / 3",borderRadius:12,background:"#f3ebe4",display:"grid",placeItems:"center",color:"#9b7664"}}>ماری</div>}
 <h2 style={{fontSize:20,fontWeight:500,margin:"16px 0 8px"}}>{p.name}</h2>{p.description?<p style={{color:"#777",lineHeight:1.9,minHeight:42}}>{p.description}</p>:null}
 {p.variants.length?<div style={{display:"grid",gap:9,marginTop:14}}>{p.variants.map(v=><div key={v.id} style={{display:"flex",justifyContent:"space-between",gap:10,alignItems:"center",padding:"10px 0",borderTop:"1px solid #eee4dc"}}><div><strong style={{fontWeight:500}}>{v.label}</strong><div style={{fontSize:12,color:"#75665d",marginTop:4}}>موجودی: {v.stock}</div></div><strong style={{whiteSpace:"nowrap"}}>{Number(v.price_toman).toLocaleString("fa-IR")} تومان</strong></div>)}</div>:<p style={{color:"#8b786c"}}>قیمت و موجودی به‌زودی اعلام می‌شود.</p>}
 </article>)}</div>}
 </main>;
}
