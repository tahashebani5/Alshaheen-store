"use client";
import { useState } from "react";
import Art from "@/components/Art";
import { ART_KINDS, type Category, type Product } from "@/lib/types";
import { createProduct, deleteProduct, setProductImage, updateProduct } from "../../actions";
import { DeleteButton, SaveField, Toggle, usePhotoUpload, useRun } from "../../ui";

function Row({ p, categories }: { p: Product; categories: Category[] }) {
  const { run, pending } = useRun();
  const { upload, busy } = usePhotoUpload();
  const save = (patch: Parameters<typeof updateProduct>[1]) => run(() => updateProduct(p.id, patch));
  return (
    <tr style={{ opacity: pending || busy ? 0.6 : 1 }}>
      <td data-l="الصورة">
        <label className="thumbbtn" style={{ background: p.bg }} title="تغيير الصورة">
          {p.photo ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={p.photo} alt="" />
          ) : (
            <Art kind={p.art_kind} paper={p.art_paper} a={p.art_a} b={p.art_b} />
          )}
          <input
            type="file"
            accept="image/*"
            aria-label={`تغيير صورة ${p.name}`}
            onChange={async (e) => {
              const path = await upload(e.target.files?.[0], "products");
              e.target.value = "";
              if (path) run(() => setProductImage(p.id, path));
            }}
          />
        </label>
        {p.photo && (
          <button type="button" className="abtn" style={{ minHeight: 28, padding: "0 8px", fontSize: 12, marginTop: 4 }} onClick={() => run(() => setProductImage(p.id, null))}>
            إزالة الصورة
          </button>
        )}
      </td>
      <td data-l="المنتج" style={{ minWidth: 220 }}>
        <div style={{ display: "grid", gap: 6 }}>
          <SaveField label="اسم المنتج" value={p.name} onSave={(v) => save({ name: v })} />
          <SaveField label="الوصف" value={p.note} onSave={(v) => save({ note: v })} />
        </div>
      </td>
      <td data-l="القسم" style={{ minWidth: 140 }}>
        <select className="inp" aria-label="القسم" value={p.category_id} onChange={(e) => save({ category_id: e.target.value })}>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
      </td>
      <td data-l="السعر (د.ل)" style={{ width: 130 }}>
        <SaveField label="السعر" type="number" value={p.price} onSave={(v) => save({ price: v })} />
        {p.old !== null && <small style={{ color: "var(--rose)", fontWeight: 600 }}>عليه عرض: {p.sell} د.ل</small>}
      </td>
      <td data-l="علامة جديد">
        <button type="button" className={p.is_new ? "abtn tog dark" : "abtn tog plain"} aria-pressed={p.is_new} onClick={() => save({ is_new: !p.is_new })}>
          {p.is_new ? "جديد" : "بدون"}
        </button>
      </td>
      <td data-l="التوفر">
        <Toggle on={p.available} yes="متوفر" no="غير متوفر" onChange={() => save({ available: !p.available })} />
      </td>
      <td data-l="حذف">
        <DeleteButton onConfirm={() => run(() => deleteProduct(p.id))} />
      </td>
    </tr>
  );
}

function AddProduct({ categories }: { categories: Category[] }) {
  const { run, pending } = useRun();
  const { upload, busy } = usePhotoUpload();
  const blank = { name: "", category_id: categories[0]?.id ?? "", price: "", unit: "د.ل", note: "", art_kind: "box" };
  const [f, setF] = useState(blank);
  const [file, setFile] = useState<File | undefined>();
  const [fileKey, setFileKey] = useState(0);
  const set = (k: keyof typeof blank) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => setF({ ...f, [k]: e.target.value });

  return (
    <section className="panel" id="add">
      <h2>إضافة منتج جديد</h2>
      <form
        className="formgrid"
        onSubmit={async (e) => {
          e.preventDefault();
          const image_path = file ? await upload(file, "products") : null;
          if (file && !image_path) return;
          run(
            () => createProduct({ ...f, image_path }),
            () => {
              setF(blank);
              setFile(undefined);
              setFileKey((k) => k + 1);
            },
          );
        }}
      >
        <label className="lbl">
          اسم المنتج
          <input className="inp" required value={f.name} onChange={set("name")} placeholder="مثال: باقة ورد أبيض" />
        </label>
        <label className="lbl">
          القسم
          <select className="inp" value={f.category_id} onChange={set("category_id")}>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </label>
        <label className="lbl">
          السعر بالدينار
          <input className="inp" required type="number" min={0} step="0.5" inputMode="decimal" value={f.price} onChange={set("price")} />
        </label>
        <label className="lbl">
          وحدة السعر
          <input className="inp" value={f.unit} onChange={set("unit")} placeholder="د.ل أو د.ل للقطعة" />
        </label>
        <label className="lbl wide">
          وصف قصير
          <input className="inp" value={f.note} onChange={set("note")} placeholder="مثال: 15 وردة مع تغليف وكرت إهداء" />
        </label>
        <label className="lbl">
          صورة المنتج
          <input key={fileKey} className="inp" type="file" accept="image/*" onChange={(e) => setFile(e.target.files?.[0])} />
        </label>
        <label className="lbl">
          الرسمة إذا لم توجد صورة
          <select className="inp" value={f.art_kind} onChange={set("art_kind")}>
            {ART_KINDS.map((k) => (
              <option key={k.id} value={k.id}>
                {k.name}
              </option>
            ))}
          </select>
        </label>
        <button className="abtn primary" disabled={pending || busy} style={{ justifySelf: "start" }}>
          {busy ? "جارٍ رفع الصورة…" : pending ? "جارٍ الإضافة…" : "إضافة المنتج"}
        </button>
      </form>
    </section>
  );
}

export default function ProductsManager({ products, categories }: { products: Product[]; categories: Category[] }) {
  const [cat, setCat] = useState("all");
  const [q, setQ] = useState("");
  const list = products.filter((p) => (cat === "all" || p.category_id === cat) && (!q.trim() || p.name.includes(q.trim())));
  return (
    <>
      <section className="panel">
        <div className="toolbar">
          <div className="chips" style={{ margin: 0 }} role="group" aria-label="تصفية حسب القسم">
            {[{ id: "all", name: "الكل" }, ...categories].map((c) => (
              <button key={c.id} type="button" className="chip" aria-pressed={cat === c.id} onClick={() => setCat(c.id)}>
                {c.name}
              </button>
            ))}
          </div>
          <input className="inp" type="search" aria-label="ابحث باسم المنتج" placeholder="ابحث باسم المنتج" value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
        <div className="tbl-wrap">
          <table className="tbl stack">
            <thead>
              <tr>
                <th>الصورة</th>
                <th>المنتج والوصف</th>
                <th>القسم</th>
                <th>السعر (د.ل)</th>
                <th>علامة جديد</th>
                <th>التوفر</th>
                <th>حذف</th>
              </tr>
            </thead>
            <tbody>
              {list.map((p) => (
                <Row key={p.id} p={p} categories={categories} />
              ))}
            </tbody>
          </table>
        </div>
        {list.length === 0 && (
          <p style={{ textAlign: "center", padding: 20, margin: 0, color: "var(--soft)" }}>
            {products.length === 0 ? "لا توجد منتجات بعد. أضف أول منتج من الأسفل." : "لا توجد منتجات تطابق البحث. جرّب اسماً آخر أو اختر \"الكل\"."}
          </p>
        )}
      </section>
      <AddProduct categories={categories} />
    </>
  );
}
