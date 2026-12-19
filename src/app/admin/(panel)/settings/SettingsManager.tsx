"use client";
import { useState } from "react";
import type { Settings } from "@/lib/types";
import { addGalleryPhoto, deleteGalleryPhoto, saveSettings } from "../../actions";
import { DeleteButton, Toggle, usePhotoUpload, useRun } from "../../ui";

const FIELDS = [
  { key: "shop_name", label: "اسم المحل" },
  { key: "slogan", label: "الجملة الرئيسية في أعلى الموقع" },
  { key: "address", label: "العنوان", hint: "مثال: جنزور، طرابلس" },
  { key: "hours", label: "أوقات العمل", hint: "مثال: يومياً من 10 صباحاً إلى 11 مساءً" },
  { key: "phone", label: "رقم الهاتف", hint: "اتركه فارغاً إذا لا تريد إظهاره" },
  { key: "facebook_url", label: "رابط صفحة فيسبوك", ltr: true },
] as const;

type Gallery = { id: string; url: string; caption: string }[];

function GalleryPanel({ gallery }: { gallery: Gallery }) {
  const { run, pending } = useRun();
  const { upload, busy } = usePhotoUpload();
  return (
    <section className="panel">
      <h2>صور &quot;من أعمالنا&quot;</h2>
      <p style={{ margin: "0 0 14px", color: "var(--soft)", fontSize: 14 }}>
        تظهر أول 6 صور في الموقع. القسم مخفي حتى تضيف صورة.
      </p>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(130px,1fr))", gap: 12 }}>
        {gallery.map((g) => (
          <div key={g.id} style={{ display: "grid", gap: 6 }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={g.url} alt="" style={{ width: "100%", aspectRatio: "1", objectFit: "cover", borderRadius: 10 }} />
            <DeleteButton disabled={pending} onConfirm={() => run(() => deleteGalleryPhoto(g.id))} />
          </div>
        ))}
        <label className="abtn dashed" style={{ aspectRatio: "1", height: "auto", flexDirection: "column", borderRadius: 10, position: "relative", cursor: "pointer" }}>
          {busy ? "جارٍ الرفع…" : "+ إضافة صور"}
          <input
            type="file"
            accept="image/*"
            multiple
            style={{ position: "absolute", inset: 0, opacity: 0, cursor: "pointer" }}
            disabled={busy || pending}
            onChange={async (e) => {
              const files = Array.from(e.target.files ?? []);
              e.target.value = "";
              for (const f of files) {
                const path = await upload(f, "gallery");
                if (path) await run(() => addGalleryPhoto(path));
              }
            }}
          />
        </label>
      </div>
    </section>
  );
}

export default function SettingsManager({ settings, autoText, gallery }: { settings: Settings; autoText: string; gallery: Gallery }) {
  const { run, pending } = useRun();
  const [f, setF] = useState(settings);
  const preview = f.announcement_text.trim() || autoText;
  return (
    <div className="cols2">
      <form
        className="panel"
        style={{ display: "grid", gap: 14 }}
        onSubmit={(e) => {
          e.preventDefault();
          run(() => saveSettings(f));
        }}
      >
        <h2 style={{ margin: 0 }}>معلومات المحل</h2>
        {FIELDS.map((x) => (
          <label key={x.key} className="lbl">
            {x.label}
            <input
              className="inp"
              dir={"ltr" in x ? "ltr" : undefined}
              placeholder={"hint" in x ? x.hint : undefined}
              value={f[x.key]}
              onChange={(e) => setF({ ...f, [x.key]: e.target.value })}
            />
          </label>
        ))}
        <button className="abtn primary" disabled={pending} style={{ justifySelf: "start" }}>
          {pending ? "جارٍ الحفظ…" : "حفظ المعلومات"}
        </button>
      </form>
      <div style={{ display: "grid", gap: 20 }}>
        <form
          className="panel"
          style={{ display: "grid", gap: 14 }}
          onSubmit={(e) => {
            e.preventDefault();
            run(() => saveSettings(f));
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
            <h2 style={{ margin: 0 }}>شريط الإعلان</h2>
            <Toggle on={f.announcement_enabled} yes="ظاهر" no="مخفي" onChange={() => setF({ ...f, announcement_enabled: !f.announcement_enabled })} />
          </div>
          <label className="lbl">
            نص خاص (اختياري)
            <textarea
              className="inp"
              rows={2}
              placeholder="اتركه فارغاً ليُكتب عرض الأسبوع تلقائياً"
              value={f.announcement_text}
              onChange={(e) => setF({ ...f, announcement_text: e.target.value })}
            />
          </label>
          {f.announcement_enabled && preview ? (
            <div className="annc-prev">{preview}</div>
          ) : (
            <p style={{ margin: 0, color: "var(--soft)", fontSize: 14 }}>
              {f.announcement_enabled ? "لا يوجد نص ولا عرض أسبوع، فالشريط لن يظهر." : "الشريط مخفي من الموقع."}
            </p>
          )}
          <button className="abtn primary" disabled={pending} style={{ justifySelf: "start" }}>
            حفظ الشريط
          </button>
        </form>
        <GalleryPanel gallery={gallery} />
      </div>
    </div>
  );
}
