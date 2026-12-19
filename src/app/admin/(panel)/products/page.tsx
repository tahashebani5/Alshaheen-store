import { loadCatalog } from "@/lib/catalog";
import { serverClient } from "@/lib/supabase/clients";
import ProductsManager from "./ProductsManager";

export default async function ProductsPage() {
  const c = await loadCatalog(await serverClient());
  return (
    <>
      <div>
        <h1>المنتجات والأسعار</h1>
        <p className="intro">غيّر أي سعر أو اسم ثم اضغط Enter أو اخرج من الخانة، ويُحفظ مباشرة ويظهر في الموقع.</p>
      </div>
      <ProductsManager products={c.products} categories={c.categories} />
    </>
  );
}
