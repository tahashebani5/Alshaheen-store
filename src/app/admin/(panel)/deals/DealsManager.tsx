"use client";
import { useState } from "react";
import { money, pctOff } from "@/lib/format";
import { createDeal, deleteDeal, setFeaturedDeal, updateDeal } from "../../actions";
import { DeleteButton, SaveField, Toggle, useRun } from "../../ui";

interface DealView {
  id: string;
  product_id: string;
  deal_price: number;
  active: boolean;
  name: string;
  old: number;
  bg: string;
  available: boolean;
}

function Row({ d, featured }: { d: DealView; featured: boolean }) {
  const { run, pending } = useRun();
  const pct = pctOff(d.old, d.deal_price);
  return (
    <tr style={{ opacity: pending ? 0.6 : 1 }}>
      <td data-l="المنتج" style={{ fontWeight: 600 }}>
        <span style={{ display: "inline-block", width: 14, height: 14, borderRadius: 4, background: d.bg, marginInlineEnd: 8, verticalAlign: "middle" }} />
        {d.name}
        {!d.available && <small style={{ display: "block", color: "#a3124c" }}>المنتج غير متوفر، فالعرض لا يظهر</small>}
      </td>
      <td data-l="السعر الأصلي" style={{ color: "var(--soft)" }}>
        <s>{money(d.old)} د.ل</s>
      </td>
      <td data-l="سعر العرض (د.ل)" style={{ width: 130 }}>
        <SaveField label="سعر العرض" type="number" value={d.deal_price} onSave={(v) => run(() => updateDeal(d.id, { deal_price: v }))} />
      </td>
      <td data-l="الخصم">
        <span className="chip-rose" style={{ marginTop: 0, fontSize: 14, direction: "ltr" }}>{pct ? `-${pct}%` : "—"}</span>
      </td>
      <td data-l="عرض الأسبوع">
        <button type="button" className={featured ? "abtn tog gold" : "abtn tog plain"} aria-pressed={featured} onClick={() => run(() => setFeaturedDeal(featured ? null : d.id))}>
          {featured ? "عرض الأسبوع" : "اجعله عرض الأسبوع"}
        </button>
      </td>
      <td data-l="الحالة">
        <Toggle on={d.active} yes="مفعّل" no="متوقف" onChange={() => run(() => updateDeal(d.id, { active: !d.active }))} />
      </td>
      <td data-l="حذف">
        <DeleteButton onConfirm={() => run(() => deleteDeal(d.id))} />
      </td>
    </tr>
  );
}

export default function DealsManager({
  rows,
  options,
  featuredId,
  announcement,
}: {
  rows: DealView[];
  options: { id: string; name: string; price: number }[];
  featuredId: string | null;
  announcement: string;
}) {
  const { run, pending } = useRun();
  const [pid, setPid] = useState(options[0]?.id ?? "");
  const [price, setPrice] = useState("");
  const chosen = options.find((o) => o.id === pid) ?? options[0];

  return (
    <>
      <section className="panel">
        {rows.length === 0 ? (
          <p style={{ margin: 0, color: "var(--soft)" }}>لا توجد عروض الآن. أضف أول عرض من الأسفل.</p>
        ) : (
          <div className="tbl-wrap">
            <table className="tbl stack">
              <thead>
                <tr>
                  <th>المنتج</th>
                  <th>السعر الأصلي</th>
                  <th>سعر العرض (د.ل)</th>
                  <th>الخصم</th>
                  <th>عرض الأسبوع</th>
                  <th>الحالة</th>
                  <th>حذف</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((d) => (
                  <Row key={d.id} d={d} featured={d.id === featuredId} />
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
      <div className="cols2">
        <section className="panel">
          <h2>إضافة عرض جديد</h2>
          {options.length === 0 ? (
            <p style={{ margin: 0, color: "var(--soft)" }}>كل المنتجات عليها عروض بالفعل.</p>
          ) : (
            <form
              style={{ display: "grid", gap: 14 }}
              onSubmit={(e) => {
                e.preventDefault();
                if (chosen) run(() => createDeal(chosen.id, price), () => setPrice(""));
              }}
            >
              <label className="lbl">
                المنتج
                <select className="inp" value={chosen?.id} onChange={(e) => setPid(e.target.value)}>
                  {options.map((o) => (
                    <option key={o.id} value={o.id}>
                      {o.name} ({money(o.price)} د.ل)
                    </option>
                  ))}
                </select>
              </label>
              <label className="lbl">
                سعر العرض بالدينار
                <input className="inp" required type="number" min={0} step="0.5" inputMode="decimal" value={price} onChange={(e) => setPrice(e.target.value)} />
              </label>
              {chosen && Number(price) > 0 && Number(price) < chosen.price && (
                <p style={{ margin: 0, color: "var(--ok)", fontWeight: 600 }}>
                  الخصم {pctOff(chosen.price, Number(price))}%، والزبون يوفّر {money(chosen.price - Number(price))} د.ل
                </p>
              )}
              <button className="abtn rose" disabled={pending} style={{ justifySelf: "start" }}>
                إضافة العرض
              </button>
            </form>
          )}
        </section>
        <section className="panel" style={{ background: "var(--plum)", borderColor: "var(--plum)" }}>
          <h2 style={{ fontSize: 16, color: "#d9bcc8", fontWeight: 600 }}>هكذا يظهر شريط الإعلان في الموقع</h2>
          {announcement ? (
            <div className="annc-prev">{announcement}</div>
          ) : (
            <p style={{ margin: 0, color: "#e2c6d1" }}>شريط الإعلان مخفي أو لا يوجد عرض أسبوع.</p>
          )}
          <p style={{ margin: "12px 0 0", fontSize: 14, color: "#d9bcc8" }}>يتغيّر تلقائياً عند اختيار عرض أسبوع آخر، إلا إذا كتبت نصاً خاصاً في الإعدادات.</p>
        </section>
      </div>
    </>
  );
}
