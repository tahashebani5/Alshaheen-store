"use client";
import { useEffect, useState } from "react";
import ProductPic from "./ProductPic";
import { money } from "@/lib/format";
import type { Category, Product } from "@/lib/types";

/** Product grid with category buttons. A link to #cat-<id> opens that category. */
export default function Catalog({ categories, products }: { categories: Category[]; products: Product[] }) {
  const [cat, setCat] = useState("all");

  useEffect(() => {
    const fromHash = () => {
      const m = location.hash.match(/^#cat-([\w-]+)$/);
      if (m && categories.some((c) => c.id === m[1])) setCat(m[1]);
    };
    fromHash();
    addEventListener("hashchange", fromHash);
    return () => removeEventListener("hashchange", fromHash);
  }, [categories]);

  const used = categories.filter((c) => products.some((p) => p.category_id === c.id));
  const list = products.filter((p) => cat === "all" || p.category_id === cat);
  const chips = [{ id: "all", name: "الكل", count: products.length }, ...used.map((c) => ({ ...c, count: products.filter((p) => p.category_id === c.id).length }))];

  return (
    <>
      <div className="chips" role="group" aria-label="تصفية حسب القسم">
        {chips.map((c) => (
          <button key={c.id} type="button" className="chip" aria-pressed={cat === c.id} onClick={() => setCat(c.id)}>
            {c.name}
            <small>{c.count}</small>
          </button>
        ))}
      </div>
      <div className="grid">
        {list.length === 0 && <div className="empty">لا توجد منتجات في هذا القسم حالياً.</div>}
        {list.map((p) => (
          <article key={p.id} className={p.available ? "card" : "card off"}>
            <div className="pic" style={{ background: p.bg }}>
              <ProductPic name={p.name} photo={p.photo} kind={p.art_kind} paper={p.art_paper} a={p.art_a} b={p.art_b} />
              {p.old ? <span className="badge deal-b">عرض</span> : p.is_new ? <span className="badge">جديد</span> : null}
            </div>
            <div className="tag">
              <b>{money(p.sell)}</b>
              {p.unit}
            </div>
            <h3>{p.name}</h3>
            {p.old ? <s>كان {money(p.old)} د.ل</s> : null}
            {p.note && <p>{p.note}</p>}
            {!p.available && <span className="out">غير متوفر حالياً</span>}
          </article>
        ))}
      </div>
    </>
  );
}
