import { loadCatalog } from "@/lib/catalog";
import { money } from "@/lib/format";
import { serverClient } from "@/lib/supabase/clients";
import SettingsManager from "./SettingsManager";

export default async function SettingsPage() {
  const c = await loadCatalog(await serverClient());
  const f = c.featured;
  const autoText = f ? `عرض الأسبوع: ${f.product.name} بـ ${money(f.price)} د.ل بدل ${money(f.old)} د.ل` : "";
  return (
    <>
      <div>
        <h1>إعدادات المحل</h1>
        <p className="intro">المعلومات التي تظهر في أعلى الموقع وفي قسم &quot;زورونا&quot; وأسفل الصفحة.</p>
      </div>
      <SettingsManager settings={c.settings} autoText={autoText} gallery={c.gallery} />
    </>
  );
}
