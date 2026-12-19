import Image from "next/image";
import Link from "next/link";
import Art from "@/components/Art";
import Catalog from "@/components/Catalog";
import HeroArt from "@/components/HeroArt";
import ProductPic from "@/components/ProductPic";
import { CategoryIcon, Check, Clock, Phone, Pin } from "@/components/Icons";
import { loadCatalog } from "@/lib/catalog";
import { money } from "@/lib/format";
import { publicClient } from "@/lib/supabase/clients";

// Prices are cached for 5 minutes; saving in the admin panel refreshes them at once.
export const revalidate = 300;

const PAPERS = [
  { name: "كرافت منقّط", bg: "radial-gradient(circle,#b98b4e 1.5px,transparent 2px) 0 0/14px 14px,#d9b27a" },
  { name: "بنفسجي ذهبي", bg: "repeating-linear-gradient(45deg,#c8a14a 0 3px,transparent 3px 16px),#4a2a50" },
  { name: "وردي منقّط", bg: "radial-gradient(circle,#fff 2px,transparent 2.5px) 0 0/18px 18px,#f6a3b8" },
  { name: "مخطّط ناعم", bg: "repeating-linear-gradient(90deg,#efe4d4 0 10px,#fff 10px 20px)" },
  { name: "أسود ذهبي", bg: "radial-gradient(circle,#c8a14a 1.5px,transparent 2px) 0 0/12px 12px,#1d0e21" },
  { name: "أبيض لامع", bg: "linear-gradient(135deg,#fff,#e9dff0)" },
];
const RIBBONS = [
  ["وردي غامق", "#e14b80,#c2185b 50%,#9c0f48"],
  ["ذهبي", "#f2d48a,#c8a14a 50%,#a8843a"],
  ["أبيض", "#fff,#f3eef5 50%,#ddd3e2"],
  ["وردي فاتح", "#ffd1dc,#f6a3b8 50%,#e48aa1"],
  ["سماوي", "#a9c7e8,#7fa8d6 50%,#5d87b8"],
  ["بنفسجي", "#6b3d73,#4a2a50 50%,#2b1630"],
];
const GALLERY_TINTS = ["#f3d4de", "#ecdce9", "#f1e2c4", "#dbe4f2", "#fde0d6", "#e9d3ef"];

export default async function Home() {
  const c = await loadCatalog(publicClient());
  const { settings: s, featured } = c;
  const shown = c.products;
  const minFrom = (cat: string) => {
    const ps = shown.filter((p) => p.category_id === cat && p.available);
    return ps.length ? Math.min(...ps.map((p) => p.sell)) : null;
  };
  const flowersFrom = minFrom("flowers") ?? Math.min(...shown.map((p) => p.sell));
  const otherDeals = c.deals.filter((d) => d.id !== featured?.id).slice(0, 3);
  const bundles = c.bundles.filter((b) => b.active && b.items.length > 0);
  const fb = s.facebook_url || "https://www.facebook.com";

  return (
    <>
      {s.announcement_enabled && c.announcement && (
        <div className="annc">
          {c.announcement}
          {c.deals.length > 0 && <a href="#deals">شاهد العروض</a>}
        </div>
      )}

      <header className="hdr">
        <div className="wrap">
          <a className="logo" href="#top">
            <b>الشاهين</b>
            <span>Gift</span>
          </a>
          <nav aria-label="القائمة">
            {c.deals.length > 0 && <a className="nl" href="#deals">العروض</a>}
            {bundles.length > 0 && <a className="nl" href="#bundles">البكجات</a>}
            <a className="nl" href="#catalog">كل المنتجات</a>
            {c.wraps.length > 0 && <a className="nl" href="#wrap">خدمة التغليف</a>}
            <a className="nl" href="#biz">للمحلات</a>
            <a href="#visit">تواصل معنا</a>
          </nav>
        </div>
      </header>

      <section className="hero" id="top">
        <div className="wrap two">
          <div className="say">
            <h1>{s.slogan || "نهديك جمال التفاصيل"}</h1>
            <p>
              باقات ورد، صناديق شوكولاتة، هدايا الخطوبة والتخرج والمواليد، وتغليف فاخر لكل مناسبة. تصفّح العروض والأسعار، وزورنا في
              المحل أو راسلنا لتجهيز هديتك.
            </p>
            <div className="acts">
              {c.deals.length > 0 ? (
                <a className="btn rose" href="#deals">عروض الأسبوع</a>
              ) : (
                <a className="btn rose" href="#catalog">تصفّح الأسعار</a>
              )}
              <a className="btn ghost" href="#catalog">كل المنتجات والأسعار</a>
            </div>
            <div className="facts">
              <div>
                <b>{money(flowersFrom)} د.ل</b>الباقات تبدأ من
              </div>
              {s.address && (
                <div>
                  <b>{s.address.split("،")[0]}</b>
                  {s.address.split("،").slice(1).join("،").trim() || "موقع المحل"}
                </div>
              )}
              <div>
                <b>{shown.length}</b>منتج في الكتالوج
              </div>
            </div>
          </div>
          <HeroArt tag={featured ? `${money(featured.price)} د.ل` : null} />
        </div>
      </section>
      <div className="ribbon" aria-hidden="true" />

      <section className="sec blush" style={{ paddingBlock: 40 }}>
        <div className="wrap">
          <h2 style={{ fontSize: 22, marginBottom: 20 }}>تسوّق حسب المناسبة</h2>
          <div className="occ">
            {c.categories
              .filter((cat) => shown.some((p) => p.category_id === cat.id))
              .map((cat) => {
                const from = minFrom(cat.id);
                return (
                  <a key={cat.id} href={`#cat-${cat.id}`}>
                    <CategoryIcon id={cat.id} />
                    <b>{cat.name}</b>
                    <span>{from !== null ? `من ${money(from)} د.ل` : "غير متوفر حالياً"}</span>
                  </a>
                );
              })}
          </div>
        </div>
      </section>

      {c.deals.length > 0 && (
        <section className="sec" id="deals">
          <div className="wrap">
            <h2 className="h2">عروض الأسبوع</h2>
            <p className="lead">أسعار مخفّضة لفترة محدودة، والعرض ساري حتى نفاد الكمية.</p>
            <div className="deals" style={featured ? undefined : { gridTemplateColumns: "minmax(0,1fr)" }}>
              {featured && (
                <article className="feat">
                  <div>
                    <span className="chip-gold">عرض الأسبوع</span>
                    <h3>{featured.product.name}</h3>
                    {featured.product.note && <p>{featured.product.note}</p>}
                    <div style={{ display: "flex", alignItems: "baseline", gap: 14, flexWrap: "wrap" }}>
                      <span className="now">
                        {money(featured.price)} <small>د.ل</small>
                      </span>
                      <s>{money(featured.old)} د.ل</s>
                    </div>
                    <span className="chip-rose">وفّر {money(featured.save)} د.ل</span>
                  </div>
                  <div className="circle" style={{ position: "relative" }}>
                    {featured.product.photo ? (
                      <Image src={featured.product.photo} alt={featured.product.name} fill sizes="300px" style={{ objectFit: "cover" }} />
                    ) : (
                      <Art kind={featured.product.art_kind} paper={featured.product.art_paper} a={featured.product.art_a} b={featured.product.art_b} />
                    )}
                  </div>
                </article>
              )}
              {otherDeals.length > 0 && (
                <div className="deal-list">
                  {otherDeals.map((d) => (
                    <article key={d.id} className="deal">
                      <div className="thumb" style={{ background: d.product.bg, position: "relative" }}>
                        <ProductPic name={d.product.name} photo={d.product.photo} kind={d.product.art_kind} paper={d.product.art_paper} a={d.product.art_a} b={d.product.art_b} sizes="120px" />
                      </div>
                      <div>
                        <h3>{d.product.name}</h3>
                        <div className="p">
                          <b>{money(d.price)} د.ل</b>
                          <s>{money(d.old)} د.ل</s>
                        </div>
                      </div>
                      <span className="pct">-{d.pct}%</span>
                    </article>
                  ))}
                </div>
              )}
            </div>
          </div>
        </section>
      )}

      {bundles.length > 0 && (
        <section className="sec blush" id="bundles">
          <div className="wrap">
            <h2 className="h2">بكجات المناسبات</h2>
            <p className="lead">هدايا مجمّعة جاهزة لكل مناسبة، بسعر أقل من شراء كل قطعة لوحدها.</p>
            <div className="bundles">
              {bundles.map((b) => (
                <article key={b.id} className={b.best ? "bundle best" : "bundle"}>
                  <div className="top" style={{ background: b.bg }}>
                    <Art kind={b.art_kind} a={b.art_a} b={b.art_b} />
                    {b.best && <span className="flag">أكبر توفير</span>}
                  </div>
                  <div className="body">
                    <h3>{b.name}</h3>
                    <ul>
                      {b.items.map((it, i) => (
                        <li key={i}>
                          <Check />
                          <span>{it.name}</span>
                          <span className="pp">{money(it.price)} د.ل</span>
                        </li>
                      ))}
                    </ul>
                    <div className="foot">
                      <div>
                        <span style={{ fontSize: 14, color: "var(--soft)" }}>سعر البكج</span>
                        <b>
                          {money(b.price)} <span style={{ fontSize: 17 }}>د.ل</span>
                        </b>
                        {b.save > 0 && <s>بدل {money(b.total)} د.ل</s>}
                      </div>
                      {b.save > 0 && <span className="save">وفّر {money(b.save)} د.ل</span>}
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}

      <section className="sec" id="catalog">
        <div className="wrap">
          <h2 className="h2">كل المنتجات والأسعار</h2>
          <p className="lead">
            الأسعار بالدينار الليبي ومحدّثة من المحل. الأسعار للاطلاع فقط، والطلب يكون في المحل أو عبر رسالة على فيسبوك.
          </p>
          <Catalog categories={c.categories} products={shown} />
        </div>
      </section>

      {c.wraps.length > 0 && (
        <section className="sec plum" id="wrap">
          <div className="wrap two" style={{ gridTemplateColumns: "minmax(0,1.1fr) minmax(0,.9fr)", alignItems: "start" }}>
            <div>
              <h2 className="h2">خدمة التغليف</h2>
              <p className="lead">جيب هديتك ونغلّفها لك، أو اختر من الورق والأشرطة المتوفرة في المحل.</p>
              <h3 className="sub">ورق التغليف</h3>
              <div className="swatches">
                {PAPERS.map((p) => (
                  <div key={p.name} style={{ aspectRatio: "auto" }}>
                    <div style={{ background: p.bg }} />
                    <span>{p.name}</span>
                  </div>
                ))}
              </div>
              <h3 className="sub">أشرطة الساتان</h3>
              <div className="ribbons">
                {RIBBONS.map(([n, g]) => (
                  <span key={n} title={n} style={{ background: `linear-gradient(${g})` }} />
                ))}
              </div>
            </div>
            <div className="pricelist">
              <h3>أسعار خدمة التغليف</h3>
              {c.wraps.map((w) => (
                <div key={w.id}>
                  <span>{w.name}</span>
                  <b>{money(w.price)} د.ل</b>
                </div>
              ))}
              <p style={{ margin: "14px 0 0", fontSize: 14, color: "var(--soft)" }}>سعر التغليف يُضاف لسعر الهدية.</p>
            </div>
          </div>
        </section>
      )}

      <section className="sec" id="biz">
        <div className="wrap two" style={{ gridTemplateColumns: "minmax(0,.9fr) minmax(0,1.1fr)" }}>
          <div className="bags" aria-hidden="true">
            <Art kind="bag" a="#ffffff" b="#2b1630" />
            <Art kind="bag" a="#c2185b" b="#ffffff" />
            <Art kind="bag" a="#ecd49b" b="#3b2312" />
          </div>
          <div>
            <h2 className="h2">تغليف بشعار محلك</h2>
            <p className="lead" style={{ marginBottom: 18 }}>
              نطبع ونجهّز أكياس وعلب الهدايا للمحلات والمجوهرات والعطور، بشعارك وألوانك.
            </p>
            <div className="feats">
              <div>
                <b>أكياس ورقية</b>
                <span>مقاسات صغيرة ومتوسطة وكبيرة</span>
              </div>
              <div>
                <b>علب فاخرة</b>
                <span>كرتون مقوّى مع شريط ساتان</span>
              </div>
              <div>
                <b>كروت وملصقات</b>
                <span>مطبوعة بشعارك</span>
              </div>
            </div>
            <a className="btn plum" href={fb}>اطلب عرض سعر عبر فيسبوك</a>
          </div>
        </div>
      </section>

      {c.gallery.length > 0 && (
        <section className="sec blush">
          <div className="wrap">
            <div style={{ display: "flex", flexWrap: "wrap", gap: 12, alignItems: "end", justifyContent: "space-between", marginBottom: 24 }}>
              <div>
                <h2 className="h2">من أعمالنا</h2>
                <p className="lead" style={{ margin: "6px 0 0" }}>صور من هدايا جهّزناها لزبائننا.</p>
              </div>
              <a href={fb} style={{ fontWeight: 600, color: "var(--rose)" }}>شاهد المزيد على فيسبوك</a>
            </div>
            <div className="gal">
              {c.gallery.slice(0, 6).map((g, i) => (
                <div key={g.id} className={i === 0 || i === 3 ? "tall" : undefined} style={{ background: GALLERY_TINTS[i % 6] }}>
                  <Image src={g.url} alt={g.caption || "من أعمال الشاهين Gift"} fill sizes="(max-width: 760px) 50vw, 300px" />
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      <section className="sec" id="visit">
        <div className="wrap two" style={{ gridTemplateColumns: "minmax(0,1.2fr) minmax(0,1fr)", alignItems: "start" }}>
          <div>
            <h2 className="h2" style={{ marginBottom: 6 }}>كيف تحصل على هديتك؟</h2>
            <p className="lead" style={{ marginBottom: 24 }}>الموقع لعرض المنتجات والأسعار فقط، ولا يوجد طلب أو دفع عبر الموقع.</p>
            <ol className="steps">
              <li>
                <i>1</i>
                <div>
                  <b>اختر من الموقع</b>
                  <span>شاهد العروض والبكجات والأسعار قبل أن تتواصل معنا.</span>
                </div>
              </li>
              <li>
                <i>2</i>
                <div>
                  <b>راسلنا أو زورنا</b>
                  <span>أرسل اسم المنتج على صفحتنا في فيسبوك، أو تعال للمحل.</span>
                </div>
              </li>
              <li>
                <i>3</i>
                <div>
                  <b>استلم هديتك مغلّفة</b>
                  <span>نجهّز الهدية بالتغليف والكرت الذي تختاره.</span>
                </div>
              </li>
            </ol>
          </div>
          <div className="visit">
            <h3>زورونا في المحل</h3>
            {s.address && (
              <div className="row">
                <Pin />
                <div>
                  <b>العنوان</b>
                  {s.address}
                </div>
              </div>
            )}
            {s.hours && (
              <div className="row">
                <Clock />
                <div>
                  <b>أوقات العمل</b>
                  {s.hours}
                </div>
              </div>
            )}
            {s.phone && (
              <div className="row">
                <Phone />
                <div>
                  <b>الهاتف</b>
                  <a href={`tel:${s.phone.replace(/[^\d+]/g, "")}`} dir="ltr" style={{ color: "#fff" }}>
                    {s.phone}
                  </a>
                </div>
              </div>
            )}
            <a className="btn rose" href={fb}>راسلنا على فيسبوك</a>
          </div>
        </div>
      </section>

      <footer className="ft">
        <div className="wrap">
          <div className="cols">
            <div>
              <span className="logo">
                <b style={{ fontSize: 38 }}>الشاهين</b>
                <span>Gift</span>
              </span>
              <p style={{ margin: "8px 0 0" }}>{s.slogan}. محل هدايا وتغليف{s.address ? ` في ${s.address}` : ""}.</p>
            </div>
            <div>
              <h4>الموقع</h4>
              {c.deals.length > 0 && <a href="#deals">العروض</a>}
              {bundles.length > 0 && <a href="#bundles">البكجات</a>}
              <a href="#catalog">كل المنتجات</a>
              {c.wraps.length > 0 && <a href="#wrap">خدمة التغليف</a>}
            </div>
            <div>
              <h4>الأقسام</h4>
              {c.categories.map((cat) => (
                <a key={cat.id} href={`#cat-${cat.id}`}>
                  {cat.name}
                </a>
              ))}
            </div>
            <div>
              <h4>تابعنا</h4>
              <a href={fb} style={{ color: "#fff" }}>صفحتنا على فيسبوك</a>
            </div>
          </div>
          <div className="bottom">
            <span>الأسعار للاطلاع فقط ويمكن أن تتغيّر.</span>
            <Link href="/admin" style={{ textDecoration: "none" }}>
              {s.shop_name}
            </Link>
          </div>
        </div>
      </footer>
    </>
  );
}
