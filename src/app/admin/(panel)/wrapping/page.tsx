import { loadCatalog } from "@/lib/catalog";
import { serverClient } from "@/lib/supabase/clients";
import WrapManager from "./WrapManager";

export default async function WrappingPage() {
  const c = await loadCatalog(await serverClient());
  const counts = Object.fromEntries(c.categories.map((cat) => [cat.id, c.products.filter((p) => p.category_id === cat.id).length]));
  return (
    <>
      <div>
        <h1>خدمة التغليف والأقسام</h1>
        <p className="intro">أسعار التغليف تظهر في قسم &quot;خدمة التغليف&quot; في الموقع، والأقسام تظهر كأزرار فوق المنتجات.</p>
      </div>
      <WrapManager wraps={c.wraps} categories={c.categories} counts={counts} />
    </>
  );
}
