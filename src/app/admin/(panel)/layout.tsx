import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { serverClient } from "@/lib/supabase/clients";
import { signOut } from "../actions";
import { SideNav, ToastProvider } from "../ui";

export const metadata: Metadata = { title: "لوحة التحكم | الشاهين Gift", robots: { index: false } };

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const db = await serverClient();
  const {
    data: { user },
  } = await db.auth.getUser();
  if (!user) redirect("/admin/login");
  const { data: isAdmin } = await db.rpc("is_admin");

  return (
    <div className="adm">
      <header className="adm-top">
        <div className="in">
          <a className="logo" href="/admin">
            <b>الشاهين</b>
            <span>Gift</span>
          </a>
          <span style={{ fontSize: 15, color: "#d9bcc8", borderInlineStart: "1px solid rgba(255,255,255,.2)", paddingInlineStart: 16 }}>لوحة التحكم</span>
          <div className="who">
            <span dir="ltr">{user.email}</span>
            <a className="btn" href="/" target="_blank" rel="noreferrer">
              عرض الموقع
            </a>
            <form action={signOut}>
              <button className="btn">تسجيل الخروج</button>
            </form>
          </div>
        </div>
      </header>
      {isAdmin ? (
        <ToastProvider>
          <div className="adm-body">
            <SideNav />
            <main className="adm-main">{children}</main>
          </div>
        </ToastProvider>
      ) : (
        <div className="adm-body">
          <div className="panel warn" style={{ maxWidth: 560 }}>
            هذا الحساب ليس له صلاحية التعديل على الموقع. اطلب من صاحب المحل إضافتك كمسؤول، أو سجّل الدخول بحساب آخر.
          </div>
        </div>
      )}
    </div>
  );
}
