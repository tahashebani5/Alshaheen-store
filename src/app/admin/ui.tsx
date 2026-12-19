"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { createContext, useCallback, useContext, useEffect, useRef, useState, useTransition } from "react";
import { browserClient } from "@/lib/supabase/browser";
import type { Result } from "./actions";

// ---------------------------------------------------------------- Messages after saving

type Notify = (msg: string, isError?: boolean) => void;
const ToastCtx = createContext<Notify>(() => {});

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toast, setToast] = useState<{ msg: string; err: boolean } | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const notify = useCallback<Notify>((msg, err = false) => {
    setToast({ msg, err });
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setToast(null), err ? 6000 : 2800);
  }, []);
  return (
    <ToastCtx.Provider value={notify}>
      {children}
      <div role="status" aria-live="polite">
        {toast && <div className={toast.err ? "toast err" : "toast"}>{toast.msg}</div>}
      </div>
    </ToastCtx.Provider>
  );
}

export const useNotify = () => useContext(ToastCtx);

/** Runs a server action, shows its message, and reports whether it worked. */
export function useRun() {
  const notify = useNotify();
  const [pending, start] = useTransition();
  const run = useCallback(
    (action: () => Promise<Result>, onOk?: () => void) =>
      new Promise<boolean>((resolve) =>
        start(async () => {
          const r = await action();
          if (r.ok) {
            notify(r.msg);
            onOk?.();
          } else notify(r.error, true);
          resolve(r.ok);
        }),
      ),
    [notify],
  );
  return { run, pending };
}

// ---------------------------------------------------------------- Side menu

const NAV = [
  { href: "/admin", label: "نظرة عامة", icon: "M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z" },
  { href: "/admin/products", label: "المنتجات والأسعار", icon: "M4 9h16v12H4zM3 6h18v3H3zM12 6v15M12 6C9 1 5 3 8 6M12 6c3-5 7-3 4 0" },
  { href: "/admin/deals", label: "العروض", icon: "M20 12l-8 8-9-9V3h8zM7.5 6a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3" },
  { href: "/admin/bundles", label: "البكجات", icon: "M3 12h8v8H3zM13 12h8v8h-8zM8 3h8v8H8z" },
  { href: "/admin/wrapping", label: "خدمة التغليف", icon: "M4 7h16v13H4zM4 12h16M12 7v13M12 7C10 3 6 4 8 7M12 7c2-4 6-3 4 0" },
  { href: "/admin/settings", label: "إعدادات المحل", icon: "M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6M12 2v3M12 19v3M4.2 4.2l2.1 2.1M17.7 17.7l2.1 2.1M2 12h3M19 12h3M4.2 19.8l2.1-2.1M17.7 6.3l2.1-2.1" },
];

export function SideNav() {
  const path = usePathname();
  return (
    <nav className="adm-nav" aria-label="أقسام لوحة التحكم">
      {NAV.map((n) => (
        <Link key={n.href} href={n.href} aria-current={path === n.href ? "page" : undefined}>
          <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
            <path d={n.icon} />
          </svg>
          <span>{n.label}</span>
        </Link>
      ))}
    </nav>
  );
}

// ---------------------------------------------------------------- Buttons

/** First click asks, second click deletes. */
export function DeleteButton({ onConfirm, label = "حذف", disabled }: { onConfirm: () => void; label?: string; disabled?: boolean }) {
  const [sure, setSure] = useState(false);
  useEffect(() => {
    if (!sure) return;
    const t = setTimeout(() => setSure(false), 3500);
    return () => clearTimeout(t);
  }, [sure]);
  return (
    <button
      type="button"
      className={sure ? "abtn del sure" : "abtn del"}
      disabled={disabled}
      onClick={() => {
        if (sure) {
          setSure(false);
          onConfirm();
        } else setSure(true);
      }}
    >
      {sure ? "تأكيد الحذف" : label}
    </button>
  );
}

export function Toggle({ on, yes, no, onChange, disabled }: { on: boolean; yes: string; no: string; onChange: () => void; disabled?: boolean }) {
  return (
    <button type="button" className={on ? "abtn tog on" : "abtn tog off"} aria-pressed={on} onClick={onChange} disabled={disabled}>
      {on ? yes : no}
    </button>
  );
}

/** A text or number field that saves when the admin leaves it or presses Enter. */
export function SaveField({
  value,
  onSave,
  label,
  type = "text",
  className = "inp",
  disabled,
}: {
  value: string | number;
  onSave: (v: string) => void;
  label: string;
  type?: "text" | "number";
  className?: string;
  disabled?: boolean;
}) {
  const [v, setV] = useState(String(value));
  useEffect(() => setV(String(value)), [value]);
  const commit = () => {
    if (v.trim() !== String(value)) onSave(v.trim());
  };
  return (
    <input
      className={type === "number" ? `${className} num` : className}
      aria-label={label}
      type={type}
      inputMode={type === "number" ? "decimal" : undefined}
      min={type === "number" ? 0 : undefined}
      step={type === "number" ? "0.5" : undefined}
      value={v}
      disabled={disabled}
      onChange={(e) => setV(e.target.value)}
      onBlur={commit}
      onKeyDown={(e) => {
        if (e.key === "Enter") (e.target as HTMLInputElement).blur();
        if (e.key === "Escape") setV(String(value));
      }}
    />
  );
}

// ---------------------------------------------------------------- Photos

/** Shrinks a photo to at most 1200 px and uploads it. Returns its storage path. */
export async function uploadPhoto(file: File, folder: "products" | "gallery"): Promise<string> {
  if (!file.type.startsWith("image/")) throw new Error("اختر ملف صورة (JPG أو PNG أو WEBP).");
  const bitmap = await createImageBitmap(file).catch(() => {
    throw new Error("تعذّر فتح الصورة. جرّب صورة أخرى بصيغة JPG أو PNG.");
  });
  const k = Math.min(1, 1200 / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * k);
  canvas.height = Math.round(bitmap.height * k);
  canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, "image/webp", 0.82));
  if (!blob) throw new Error("تعذّر تجهيز الصورة.");
  const path = `${folder}/${crypto.randomUUID()}.webp`;
  const { error } = await browserClient().storage.from("product-images").upload(path, blob, { contentType: "image/webp", cacheControl: "31536000" });
  if (error) throw new Error(`تعذّر رفع الصورة. ${error.message}`);
  return path;
}

export function usePhotoUpload() {
  const notify = useNotify();
  const [busy, setBusy] = useState(false);
  const upload = useCallback(
    async (file: File | undefined, folder: "products" | "gallery") => {
      if (!file) return null;
      setBusy(true);
      try {
        return await uploadPhoto(file, folder);
      } catch (e) {
        notify((e as Error).message, true);
        return null;
      } finally {
        setBusy(false);
      }
    },
    [notify],
  );
  return { upload, busy };
}
