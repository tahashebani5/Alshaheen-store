import Link from "next/link";
import { loadCatalog } from "@/lib/catalog";
import { money } from "@/lib/format";
import { serverClient } from "@/lib/supabase/clients";
import { MakeAvailable } from "./widgets";

const when = new Intl.DateTimeFormat("ar-LY-u-nu-latn", { dateStyle: "medium", timeStyle: "short", timeZone: "Africa/Tripoli" });

export default async function Overview() {
  const db = await serverClient();
  const [c, log] = await Promise.all([
    loadCatalog(db),
    db.from("activity_log").select("id, message, created_at").order("created_at", { ascending: false }).limit(8),
  ]);
  const off = c.products.filter((p) => !p.available);
  const activeDeals = c.dealRows.filter((d) => d.active).length;
  const shownBundles = c.bundles.filter((b) => b.active && b.items.length).length;
  const f = c.featured;

  return (
    <>
      <div>
        <h1>أهلاً بك</h1>
        <p className="intro">نظرة سريعة على المنتجات والعروض في الموقع.</p>
      </div>
      <div className="stats">
        <div>
          <b>{c.products.length}</b>منتج في الكتالوج
        </div>
        <div>
          <b style={{ color: "var(--rose)" }}>{activeDeals}</b>عرض مفعّل
        </div>
        <div>
          <b>{shownBundles}</b>بكج يظهر في الموقع
        </div>
        <div>
          <b style={{ color: "#a3124c" }}>{off.length}</b>غير متوفر حالياً
        </div>
      </div>
      <div className="cols2">
        <div style={{ display: "grid", gap: 20 }}>
          <section className="panel" style={{ background: "var(--plum)", color: "#fbe8ee", borderColor: "var(--plum)" }}>
            <div style={{ display: "flex", justifyContent: "space-between", gap: 12, flexWrap: "wrap", alignItems: "center" }}>
              <h2 style={{ margin: 0, fontSize: 18, color: "#fff" }}>عرض الأسبوع في أعلى الموقع</h2>
              <Link className="abtn" href="/admin/deals" style={{ background: "transparent", color: "#fff", borderColor: "rgba(255,255,255,.3)" }}>
                تغيير العرض
              </Link>
            </div>
            {f ? (
              <>
                <p style={{ margin: "10px 0 4px", font: "700 30px/1.3 var(--ruqaa)", color: "#fff" }}>{f.product.name}</p>
                <div style={{ display: "flex", gap: 12, alignItems: "baseline", flexWrap: "wrap" }}>
                  <b style={{ fontSize: 32, color: "#fff" }}>{money(f.price)} د.ل</b>
                  <s style={{ color: "#bfa2b0" }}>{money(f.old)} د.ل</s>
                  <span className="chip-rose" style={{ marginTop: 0 }}>-{f.pct}%</span>
                </div>
              </>
            ) : (
              <p style={{ margin: "10px 0 0", color: "#e2c6d1" }}>لا يوجد عرض أسبوع الآن. اختر واحداً من صفحة العروض.</p>
            )}
          </section>
          <section className="panel">
            <h2>إجراءات سريعة</h2>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(2,minmax(0,1fr))", gap: 10 }}>
              <Link className="abtn" href="/admin/products#add" style={{ background: "var(--blush)", minHeight: 52 }}>إضافة منتج</Link>
              <Link className="abtn" href="/admin/deals" style={{ background: "var(--blush)", minHeight: 52 }}>إضافة عرض</Link>
              <Link className="abtn" href="/admin/bundles" style={{ background: "var(--blush)", minHeight: 52 }}>إنشاء بكج</Link>
              <Link className="abtn" href="/admin/settings" style={{ background: "var(--blush)", minHeight: 52 }}>تعديل شريط الإعلان</Link>
            </div>
          </section>
        </div>
        <div style={{ display: "grid", gap: 20 }}>
          <section className="panel">
            <h2>غير متوفر حالياً</h2>
            {off.length === 0 ? (
              <p style={{ margin: 0, color: "var(--soft)" }}>كل المنتجات متوفرة.</p>
            ) : (
              off.map((p) => (
                <div key={p.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10, padding: "8px 0", borderBottom: "1px solid #f1e1e7" }}>
                  <span>{p.name}</span>
                  <MakeAvailable id={p.id} />
                </div>
              ))
            )}
          </section>
          <section className="panel">
            <h2>آخر التعديلات</h2>
            {!log.data?.length ? (
              <p style={{ margin: 0, color: "var(--soft)" }}>لم تُحفظ أي تعديلات بعد.</p>
            ) : (
              <ol className="log">
                {log.data.map((l) => (
                  <li key={l.id}>
                    <span>{l.message}</span>
                    <time dateTime={l.created_at}>{when.format(new Date(l.created_at))}</time>
                  </li>
                ))}
              </ol>
            )}
          </section>
        </div>
      </div>
    </>
  );
}
