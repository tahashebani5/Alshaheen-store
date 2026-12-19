"use client";
import Art from "@/components/Art";
import { money } from "@/lib/format";
import { ART_KINDS, type Bundle, type BundleItemRow } from "@/lib/types";
import { createBundle, deleteBundle, toggleBundleItem, updateBundle } from "../../actions";
import { DeleteButton, SaveField, Toggle, useRun } from "../../ui";

type Item = { id: string; name: string; price: number };

function BundleCard({ b, items, products, wraps }: { b: Bundle; items: BundleItemRow[]; products: Item[]; wraps: Item[] }) {
  const { run, pending } = useRun();
  const mine = items.filter((i) => i.bundle_id === b.id);
  const has = (kind: "product" | "wrap", id: string) => mine.some((i) => (kind === "product" ? i.product_id : i.wrap_service_id) === id);
  const pick = (kind: "product" | "wrap", list: Item[]) =>
    list.map((x) => {
      const on = has(kind, x.id);
      return (
        <button
          key={x.id}
          type="button"
          className={on ? "abtn tog dark" : "abtn"}
          aria-pressed={on}
          disabled={pending}
          onClick={() => run(() => toggleBundleItem(b.id, kind, x.id))}
        >
          {on ? "✓ " : "+ "}
          {x.name} · {money(x.price)}
        </button>
      );
    });

  return (
    <section className="panel" style={{ opacity: pending ? 0.75 : 1, display: "grid", gap: 16 }}>
      <div style={{ display: "flex", gap: 16, alignItems: "flex-start", flexWrap: "wrap" }}>
        <div style={{ width: 110, borderRadius: 12, padding: 10, background: b.bg, flexShrink: 0 }}>
          <Art kind={b.art_kind} a={b.art_a} b={b.art_b} />
        </div>
        <div style={{ flex: "1 1 260px", display: "grid", gap: 10 }}>
          <label className="lbl">
            اسم البكج
            <SaveField label="اسم البكج" value={b.name} onSave={(v) => run(() => updateBundle(b.id, { name: v }))} />
          </label>
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap", alignItems: "end" }}>
            <label className="lbl" style={{ flex: "1 1 150px" }}>
              الرسمة
              <select className="inp" value={b.art_kind} onChange={(e) => run(() => updateBundle(b.id, { art_kind: e.target.value }))}>
                {ART_KINDS.map((k) => (
                  <option key={k.id} value={k.id}>
                    {k.name}
                  </option>
                ))}
              </select>
            </label>
            <label className="lbl">
              لون الخلفية
              <input
                className="inp"
                type="color"
                style={{ width: 64, padding: 4 }}
                defaultValue={b.bg}
                onBlur={(e) => e.target.value !== b.bg && run(() => updateBundle(b.id, { bg: e.target.value }))}
              />
            </label>
            <Toggle on={b.active} yes="يظهر في الموقع" no="مخفي" onChange={() => run(() => updateBundle(b.id, { active: !b.active }))} />
            <DeleteButton label="حذف البكج" onConfirm={() => run(() => deleteBundle(b.id))} />
          </div>
        </div>
      </div>

      <div>
        <h3 style={{ fontSize: 15, marginBottom: 8 }}>المنتجات في البكج</h3>
        <div className="picks">{pick("product", products)}</div>
      </div>
      {wraps.length > 0 && (
        <div>
          <h3 style={{ fontSize: 15, marginBottom: 8 }}>إضافات من خدمة التغليف</h3>
          <div className="picks">{pick("wrap", wraps)}</div>
        </div>
      )}

      <div className="sum">
        <div>
          مجموع القطع
          <b>{money(b.total)} د.ل</b>
        </div>
        <label className="lbl" style={{ fontWeight: 400 }}>
          سعر البكج
          <SaveField label="سعر البكج" type="number" value={b.price} onSave={(v) => run(() => updateBundle(b.id, { price: v }))} />
        </label>
        <div>
          الزبون يوفّر
          <b style={{ color: b.save > 0 ? "var(--ok)" : "#a3124c" }}>{money(b.save)} د.ل</b>
        </div>
      </div>
      {b.active && mine.length === 0 && <p className="warn" style={{ margin: 0 }}>البكج لا يظهر في الموقع حتى تختار قطعة واحدة على الأقل.</p>}
      {mine.length > 0 && b.save <= 0 && <p className="warn" style={{ margin: 0 }}>سعر البكج ليس أقل من مجموع القطع، فلن يظهر توفير للزبون.</p>}
    </section>
  );
}

export default function BundlesManager({ bundles, items, products, wraps }: { bundles: Bundle[]; items: BundleItemRow[]; products: Item[]; wraps: Item[] }) {
  const { run, pending } = useRun();
  return (
    <>
      {bundles.length === 0 && (
        <section className="panel">
          <p style={{ margin: 0, color: "var(--soft)" }}>لا توجد بكجات بعد. أنشئ أول بكج من الزر بالأسفل.</p>
        </section>
      )}
      {bundles.map((b) => (
        <BundleCard key={b.id} b={b} items={items} products={products} wraps={wraps} />
      ))}
      <button type="button" className="abtn dashed" style={{ minHeight: 56 }} disabled={pending} onClick={() => run(() => createBundle())}>
        + إنشاء بكج جديد
      </button>
    </>
  );
}
