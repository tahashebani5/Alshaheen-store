import { loadCatalog } from "@/lib/catalog";
import { serverClient } from "@/lib/supabase/clients";
import DealsManager from "./DealsManager";

export default async function DealsPage() {
  const c = await loadCatalog(await serverClient());
  const rows = c.dealRows.map((d) => {
    const p = c.products.find((x) => x.id === d.product_id)!;
    return { ...d, name: p.name, old: p.price, bg: p.bg, available: p.available };
  });
  const options = c.products.filter((p) => !c.dealRows.some((d) => d.product_id === p.id)).map((p) => ({ id: p.id, name: p.name, price: p.price }));
  return (
    <>
      <div>
        <h1>العروض</h1>
        <p className="intro">اختر منتجاً وحدّد سعر العرض. الموقع يعرض السعر القديم مشطوباً ونسبة الخصم تلقائياً.</p>
      </div>
      <DealsManager rows={rows} options={options} featuredId={c.settings.featured_deal_id} announcement={c.settings.announcement_enabled ? c.announcement : ""} />
    </>
  );
}
