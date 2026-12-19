"use client";
import Link from "next/link";
import { useActionState } from "react";
import { signIn } from "../actions";

export default function Login() {
  const [error, action, pending] = useActionState(signIn, null);
  return (
    <main className="login">
      <form action={action}>
        <div className="logo">
          <b>الشاهين</b>
          <span>Gift</span>
        </div>
        <h1 style={{ fontSize: 20, textAlign: "center" }}>دخول لوحة التحكم</h1>
        <label className="lbl">
          البريد الإلكتروني
          <input className="inp" name="email" type="email" autoComplete="email" dir="ltr" required />
        </label>
        <label className="lbl">
          كلمة المرور
          <input className="inp" name="password" type="password" autoComplete="current-password" dir="ltr" required />
        </label>
        {error && (
          <p className="err" role="alert">
            {error}
          </p>
        )}
        <button className="abtn primary" disabled={pending}>
          {pending ? "جارٍ الدخول…" : "دخول"}
        </button>
        <Link href="/" style={{ textAlign: "center", fontSize: 14, color: "var(--soft)" }}>
          العودة للموقع
        </Link>
      </form>
    </main>
  );
}
