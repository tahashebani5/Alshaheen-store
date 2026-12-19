import { loadCatalog } from "@/lib/catalog";
import { serverClient } from "@/lib/supabase/clients";
import BundlesManager from "./BundlesManager";

export default async function BundlesPage() {
  const c = await loadCatalog(await serverClient());
  return (
    <>
      <div>
        <h1>البكجات</h1>
        <p className="intro">اختر القطع التي في كل بكج، والموقع يحسب مجموع الأسعار والتوفير للزبون تلقائياً.</p>
      </div>
      <BundlesManager
        bundles={c.bundles}
        items={c.bundleItems}
        products={c.products.map((p) => ({ id: p.id, name: p.name, price: p.sell }))}
        wraps={c.wraps.map((w) => ({ id: w.id, name: w.name, price: w.price }))}
      />
    </>
  );
}
