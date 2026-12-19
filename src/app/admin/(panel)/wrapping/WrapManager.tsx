"use client";
import { useState } from "react";
import type { Category, WrapService } from "@/lib/types";
import { createCategory, createWrap, deleteCategory, deleteWrap, updateCategory, updateWrap } from "../../actions";
import { DeleteButton, SaveField, useRun } from "../../ui";

function WrapRow({ w }: { w: WrapService }) {
  const { run, pending } = useRun();
  return (
    <tr style={{ opacity: pending ? 0.6 : 1 }}>
      <td data-l="الخدمة">
        <SaveField label="اسم الخدمة" value={w.name} onSave={(v) => run(() => updateWrap(w.id, { name: v }))} />
      </td>
      <td data-l="السعر (د.ل)" style={{ width: 130 }}>
        <SaveField label="السعر" type="number" value={w.price} onSave={(v) => run(() => updateWrap(w.id, { price: v }))} />
      </td>
      <td data-l="حذف">
        <DeleteButton onConfirm={() => run(() => deleteWrap(w.id))} />
      </td>
    </tr>
  );
}

function CategoryRow({ c, count }: { c: Category; count: number }) {
  const { run, pending } = useRun();
  return (
    <tr style={{ opacity: pending ? 0.6 : 1 }}>
      <td data-l="القسم">
        <SaveField label="اسم القسم" value={c.name} onSave={(v) => run(() => updateCategory(c.id, v))} />
      </td>
      <td data-l="المنتجات" style={{ color: "var(--soft)", whiteSpace: "nowrap" }}>{count} منتج</td>
      <td data-l="حذف">
        <DeleteButton onConfirm={() => run(() => deleteCategory(c.id))} />
      </td>
    </tr>
  );
}

export default function WrapManager({ wraps, categories, counts }: { wraps: WrapService[]; categories: Category[]; counts: Record<string, number> }) {
  const { run, pending } = useRun();
  const [newCat, setNewCat] = useState("");
  return (
    <div className="cols2">
      <section className="panel">
        <h2>أسعار خدمة التغليف</h2>
        {wraps.length === 0 ? (
          <p style={{ color: "var(--soft)" }}>لا توجد خدمات. قسم التغليف مخفي من الموقع حتى تضيف خدمة.</p>
        ) : (
          <div className="tbl-wrap">
            <table className="tbl stack">
              <thead>
                <tr>
                  <th>الخدمة</th>
                  <th>السعر (د.ل)</th>
                  <th>حذف</th>
                </tr>
              </thead>
              <tbody>
                {wraps.map((w) => (
                  <WrapRow key={w.id} w={w} />
                ))}
              </tbody>
            </table>
          </div>
        )}
        <button type="button" className="abtn dashed" style={{ marginTop: 14, width: "100%" }} disabled={pending} onClick={() => run(() => createWrap())}>
          + إضافة خدمة
        </button>
      </section>
      <section className="panel">
        <h2>أقسام المنتجات</h2>
        <div className="tbl-wrap">
          <table className="tbl stack">
            <thead>
              <tr>
                <th>القسم</th>
                <th>المنتجات</th>
                <th>حذف</th>
              </tr>
            </thead>
            <tbody>
              {categories.map((c) => (
                <CategoryRow key={c.id} c={c} count={counts[c.id] ?? 0} />
              ))}
            </tbody>
          </table>
        </div>
        <form
          style={{ display: "flex", gap: 10, marginTop: 14, flexWrap: "wrap" }}
          onSubmit={(e) => {
            e.preventDefault();
            run(() => createCategory(newCat), () => setNewCat(""));
          }}
        >
          <input className="inp" style={{ flex: "1 1 180px" }} aria-label="اسم القسم الجديد" placeholder="اسم القسم الجديد" required value={newCat} onChange={(e) => setNewCat(e.target.value)} />
          <button className="abtn primary" disabled={pending}>
            إضافة قسم
          </button>
        </form>
      </section>
    </div>
  );
}
