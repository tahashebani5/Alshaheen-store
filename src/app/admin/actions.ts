"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { serverClient } from "@/lib/supabase/clients";
import { PHOTO_BUCKET } from "@/lib/supabase/env";
import { money } from "@/lib/format";
import type { ArtKind } from "@/lib/types";

export type Result = { ok: true; msg: string } | { ok: false; error: string };

type DB = Awaited<ReturnType<typeof serverClient>>;

class Problem extends Error {}

async function adminDb(): Promise<DB> {
  const db = await serverClient();
  const {
    data: { user },
  } = await db.auth.getUser();
  if (!user) throw new Problem("انتهت الجلسة. سجّل الدخول مرة أخرى.");
  const { data: ok } = await db.rpc("is_admin");
  if (!ok) throw new Problem("هذا الحساب ليس له صلاحية التعديل.");
  return db;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function must<T = any>(res: { data: unknown; error: { message: string; code?: string } | null }, what: string): T {
  if (res.error) {
    if (res.error.code === "23503") throw new Problem(`لا يمكن ${what} لأنه مستخدم في مكان آخر.`);
    if (res.error.code === "23505") throw new Problem(`لا يمكن ${what}: موجود مسبقاً.`);
    if (res.error.code === "PGRST116") throw new Problem(`تعذّر ${what}: العنصر غير موجود. حدّث الصفحة.`);
    throw new Problem(`تعذّر ${what}. ${res.error.message}`);
  }
  return res.data as T;
}

async function done(db: DB, msg: string): Promise<Result> {
  await db.from("activity_log").insert({ message: msg });
  revalidatePath("/");
  revalidatePath("/admin", "layout");
  return { ok: true, msg };
}

async function guard(fn: () => Promise<Result>): Promise<Result> {
  try {
    return await fn();
  } catch (e) {
    if (e instanceof Problem) return { ok: false, error: e.message };
    console.error(e);
    return { ok: false, error: "حدث خطأ غير متوقع ولم يُحفظ التعديل. حاول مرة أخرى." };
  }
}

function price(v: unknown): number {
  const n = typeof v === "number" ? v : parseFloat(String(v ?? "").replace(",", "."));
  if (!Number.isFinite(n) || n < 0) throw new Problem("اكتب السعر رقماً، مثل 55 أو 12.5.");
  return Math.round(n * 100) / 100;
}

function text(v: unknown, label: string, required = true): string {
  const s = String(v ?? "").trim();
  if (required && !s) throw new Problem(`اكتب ${label}.`);
  if (s.length > 300) throw new Problem(`${label} طويل جداً.`);
  return s;
}

const COLOR = /^#[0-9a-f]{6}$/i;
const KINDS: ArtKind[] = ["bouquet", "choco", "box", "balloon", "basket", "bag", "tray", "ribbon", "combo"];

async function removePhoto(db: DB, path: string | null | undefined) {
  if (path) await db.storage.from(PHOTO_BUCKET).remove([path]);
}

// ---------------------------------------------------------------- Login

export async function signIn(_: string | null, form: FormData): Promise<string | null> {
  const email = String(form.get("email") ?? "").trim();
  const password = String(form.get("password") ?? "");
  if (!email || !password) return "اكتب البريد الإلكتروني وكلمة المرور.";
  const db = await serverClient();
  const { error } = await db.auth.signInWithPassword({ email, password });
  if (error) return "البريد الإلكتروني أو كلمة المرور غير صحيحة.";
  redirect("/admin");
}

export async function signOut() {
  const db = await serverClient();
  await db.auth.signOut();
  redirect("/admin/login");
}

// ---------------------------------------------------------------- Products

export interface ProductPatch {
  name?: string;
  category_id?: string;
  price?: number | string;
  unit?: string;
  note?: string;
  is_new?: boolean;
  available?: boolean;
  art_kind?: string;
  bg?: string;
}

export async function updateProduct(id: string, patch: ProductPatch): Promise<Result> {
  return guard(async () => {
    const db = await adminDb();
    const row: Record<string, unknown> = {};
    if ("name" in patch) row.name = text(patch.name, "اسم المنتج");
    if ("category_id" in patch) row.category_id = text(patch.category_id, "القسم");
    if ("price" in patch) row.price = price(patch.price);
    if ("unit" in patch) row.unit = text(patch.unit, "وحدة السعر");
    if ("note" in patch) row.note = text(patch.note, "الوصف", false);
    if ("is_new" in patch) row.is_new = !!patch.is_new;
    if ("available" in patch) row.available = !!patch.available;
    if ("art_kind" in patch && KINDS.includes(patch.art_kind as ArtKind)) row.art_kind = patch.art_kind;
    if ("bg" in patch && COLOR.test(String(patch.bg))) row.bg = patch.bg;
    const p = must(await db.from("products").update(row).eq("id", id).select("name, price").single(), "حفظ المنتج");
    const msg =
      "price" in row
        ? `تم تغيير سعر "${p.name}" إلى ${money(p.price)} د.ل`
        : "available" in row
          ? row.available
            ? `أصبح "${p.name}" متوفراً`
            : `أصبح "${p.name}" غير متوفر`
          : "is_new" in row
            ? row.is_new
              ? `أصبح "${p.name}" يظهر كمنتج جديد`
              : `أُزيلت علامة جديد عن "${p.name}"`
            : `تم حفظ "${p.name}"`;
    return done(db, msg);
  });
}

export async function createProduct(input: {
  name: string;
  category_id: string;
  price: string | number;
  unit?: string;
  note?: string;
  art_kind?: string;
  image_path?: string | null;
}): Promise<Result> {
  return guard(async () => {
    const db = await adminDb();
    const kind = KINDS.includes(input.art_kind as ArtKind) ? input.art_kind : "box";
    const { data: last } = await db.from("products").select("sort").order("sort", { ascending: false }).limit(1);
    const row = {
      name: text(input.name, "اسم المنتج"),
      category_id: text(input.category_id, "القسم"),
      price: price(input.price),
      unit: text(input.unit || "د.ل", "وحدة السعر"),
      note: text(input.note, "الوصف", false),
      art_kind: kind,
      image_path: input.image_path || null,
      is_new: true,
      sort: (last?.[0]?.sort ?? 0) + 1,
    };
    must(await db.from("products").insert(row), "إضافة المنتج");
    return done(db, `تمت إضافة "${row.name}" للكتالوج بسعر ${money(row.price)} د.ل`);
  });
}

export async function setProductImage(id: string, path: string | null): Promise<Result> {
  return guard(async () => {
    const db = await adminDb();
    const old = must(await db.from("products").select("image_path, name").eq("id", id).single(), "تغيير الصورة");
    must(await db.from("products").update({ image_path: path }).eq("id", id), "تغيير الصورة");
    if (old.image_path && old.image_path !== path) await removePhoto(db, old.image_path);
    return done(db, path ? `تم تغيير صورة "${old.name}"` : `أُزيلت صورة "${old.name}"`);
  });
}

export async function deleteProduct(id: string): Promise<Result> {
  return guard(async () => {
    const db = await adminDb();
    const p = must(await db.from("products").select("name, image_path").eq("id", id).single(), "حذف المنتج");
    must(await db.from("products").delete().eq("id", id), "حذف المنتج");
    await removePhoto(db, p.image_path);
    return done(db, `تم حذف "${p.name}"`);
  });
}

// ---------------------------------------------------------------- Deals

async function productName(db: DB, dealId: string) {
  const d = must(await db.from("deals").select("products(name, price)").eq("id", dealId).single(), "قراءة العرض");
  return (d as unknown as { products: { name: string; price: number } }).products;
}

export async function createDeal(productId: string, dealPrice: string | number): Promise<Result> {
  return guard(async () => {
    const db = await adminDb();
    const p = must(await db.from("products").select("name, price").eq("id", productId).single(), "إضافة العرض");
    const v = price(dealPrice);
    if (v >= Number(p.price)) throw new Problem(`سعر العرض يجب أن يكون أقل من السعر الأصلي (${money(p.price)} د.ل).`);
    must(await db.from("deals").insert({ product_id: productId, deal_price: v, active: true }), "إضافة العرض");
    return done(db, `تمت إضافة عرض على "${p.name}" بسعر ${money(v)} د.ل`);
  });
}

export async function updateDeal(id: string, patch: { deal_price?: string | number; active?: boolean }): Promise<Result> {
  return guard(async () => {
    const db = await adminDb();
    const p = await productName(db, id);
    const row: Record<string, unknown> = {};
    if ("deal_price" in patch) {
      row.deal_price = price(patch.deal_price);
      if ((row.deal_price as number) >= Number(p.price))
        throw new Problem(`سعر العرض يجب أن يكون أقل من السعر الأصلي (${money(p.price)} د.ل).`);
    }
    if ("active" in patch) row.active = !!patch.active;
    must(await db.from("deals").update(row).eq("id", id), "حفظ العرض");
    return done(
      db,
      "deal_price" in row
        ? `سعر عرض "${p.name}" أصبح ${money(row.deal_price as number)} د.ل`
        : row.active
          ? `تم تفعيل عرض "${p.name}"`
          : `تم إيقاف عرض "${p.name}"`,
    );
  });
}

export async function setFeaturedDeal(id: string | null): Promise<Result> {
  return guard(async () => {
    const db = await adminDb();
    must(await db.from("settings").update({ featured_deal_id: id }).eq("id", 1), "اختيار عرض الأسبوع");
    if (!id) return done(db, "لا يوجد عرض أسبوع الآن");
    const p = await productName(db, id);
    return done(db, `"${p.name}" أصبح عرض الأسبوع`);
  });
}

export async function deleteDeal(id: string): Promise<Result> {
  return guard(async () => {
    const db = await adminDb();
    const p = await productName(db, id);
    must(await db.from("deals").delete().eq("id", id), "حذف العرض");
    return done(db, `تم حذف عرض "${p.name}"`);
  });
}

// ---------------------------------------------------------------- Bundles

export async function createBundle(): Promise<Result> {
  return guard(async () => {
    const db = await adminDb();
    const { data: last } = await db.from("bundles").select("sort").order("sort", { ascending: false }).limit(1);
    must(await db.from("bundles").insert({ name: "بكج جديد", price: 0, active: false, sort: (last?.[0]?.sort ?? 0) + 1 }), "إنشاء البكج");
    return done(db, "تم إنشاء بكج جديد. اختر القطع وحدّد السعر ثم اجعله ظاهراً.");
  });
}

export async function updateBundle(
  id: string,
  patch: { name?: string; price?: string | number; active?: boolean; art_kind?: string; art_a?: string; art_b?: string; bg?: string },
): Promise<Result> {
  return guard(async () => {
    const db = await adminDb();
    const row: Record<string, unknown> = {};
    if ("name" in patch) row.name = text(patch.name, "اسم البكج");
    if ("price" in patch) row.price = price(patch.price);
    if ("active" in patch) row.active = !!patch.active;
    if ("art_kind" in patch && KINDS.includes(patch.art_kind as ArtKind)) row.art_kind = patch.art_kind;
    for (const k of ["art_a", "art_b", "bg"] as const) if (k in patch && COLOR.test(String(patch[k]))) row[k] = patch[k];
    const b = must(await db.from("bundles").update(row).eq("id", id).select("name, price, active").single(), "حفظ البكج");
    return done(
      db,
      "price" in row ? `سعر ${b.name} أصبح ${money(b.price)} د.ل` : "active" in row ? (b.active ? `${b.name} يظهر في الموقع` : `${b.name} أصبح مخفياً`) : `تم حفظ ${b.name}`,
    );
  });
}

export async function toggleBundleItem(bundleId: string, kind: "product" | "wrap", itemId: string): Promise<Result> {
  return guard(async () => {
    const db = await adminDb();
    const col = kind === "product" ? "product_id" : "wrap_service_id";
    const b = must(await db.from("bundles").select("name").eq("id", bundleId).single(), "تعديل البكج");
    const existing = must(await db.from("bundle_items").select("id").eq("bundle_id", bundleId).eq(col, itemId), "تعديل البكج");
    const name =
      kind === "product"
        ? must(await db.from("products").select("name").eq("id", itemId).single(), "تعديل البكج").name
        : must(await db.from("wrap_services").select("name").eq("id", itemId).single(), "تعديل البكج").name;
    if (existing.length) {
      must(await db.from("bundle_items").delete().eq("id", existing[0].id), "تعديل البكج");
      return done(db, `أُزيل "${name}" من ${b.name}`);
    }
    const { data: last } = await db.from("bundle_items").select("sort").eq("bundle_id", bundleId).order("sort", { ascending: false }).limit(1);
    must(await db.from("bundle_items").insert({ bundle_id: bundleId, [col]: itemId, sort: (last?.[0]?.sort ?? 0) + 1 }), "تعديل البكج");
    return done(db, `أُضيف "${name}" إلى ${b.name}`);
  });
}

export async function deleteBundle(id: string): Promise<Result> {
  return guard(async () => {
    const db = await adminDb();
    const b = must(await db.from("bundles").select("name").eq("id", id).single(), "حذف البكج");
    must(await db.from("bundles").delete().eq("id", id), "حذف البكج");
    return done(db, `تم حذف ${b.name}`);
  });
}

// ---------------------------------------------------------------- Wrapping services

export async function createWrap(): Promise<Result> {
  return guard(async () => {
    const db = await adminDb();
    const { data: last } = await db.from("wrap_services").select("sort").order("sort", { ascending: false }).limit(1);
    must(await db.from("wrap_services").insert({ name: "خدمة جديدة", price: 0, sort: (last?.[0]?.sort ?? 0) + 1 }), "إضافة الخدمة");
    return done(db, "تمت إضافة خدمة جديدة. غيّر اسمها وسعرها.");
  });
}

export async function updateWrap(id: string, patch: { name?: string; price?: string | number }): Promise<Result> {
  return guard(async () => {
    const db = await adminDb();
    const row: Record<string, unknown> = {};
    if ("name" in patch) row.name = text(patch.name, "اسم الخدمة");
    if ("price" in patch) row.price = price(patch.price);
    const w = must(await db.from("wrap_services").update(row).eq("id", id).select("name, price").single(), "حفظ الخدمة");
    return done(db, "price" in row ? `سعر "${w.name}" أصبح ${money(w.price)} د.ل` : `تم حفظ "${w.name}"`);
  });
}

export async function deleteWrap(id: string): Promise<Result> {
  return guard(async () => {
    const db = await adminDb();
    const w = must(await db.from("wrap_services").select("name").eq("id", id).single(), "حذف الخدمة");
    must(await db.from("wrap_services").delete().eq("id", id), "حذف الخدمة");
    return done(db, `تم حذف "${w.name}"`);
  });
}

// ---------------------------------------------------------------- Categories

export async function createCategory(name: string): Promise<Result> {
  return guard(async () => {
    const db = await adminDb();
    const n = text(name, "اسم القسم");
    const { data: last } = await db.from("categories").select("sort").order("sort", { ascending: false }).limit(1);
    must(await db.from("categories").insert({ id: `c${Date.now().toString(36)}`, name: n, sort: (last?.[0]?.sort ?? 0) + 1 }), "إضافة القسم");
    return done(db, `تمت إضافة قسم "${n}"`);
  });
}

export async function updateCategory(id: string, name: string): Promise<Result> {
  return guard(async () => {
    const db = await adminDb();
    const n = text(name, "اسم القسم");
    must(await db.from("categories").update({ name: n }).eq("id", id), "حفظ القسم");
    return done(db, `تم تغيير اسم القسم إلى "${n}"`);
  });
}

export async function deleteCategory(id: string): Promise<Result> {
  return guard(async () => {
    const db = await adminDb();
    const c = must(await db.from("categories").select("name").eq("id", id).single(), "حذف القسم");
    const { count } = await db.from("products").select("id", { count: "exact", head: true }).eq("category_id", id);
    if (count) throw new Problem(`لا يمكن حذف قسم "${c.name}" لأن فيه ${count} منتج. انقل المنتجات لقسم آخر أولاً.`);
    must(await db.from("categories").delete().eq("id", id), "حذف القسم");
    return done(db, `تم حذف قسم "${c.name}"`);
  });
}

// ---------------------------------------------------------------- Settings and gallery

export async function saveSettings(input: {
  shop_name: string;
  slogan: string;
  address: string;
  hours: string;
  phone: string;
  facebook_url: string;
  announcement_enabled: boolean;
  announcement_text: string;
}): Promise<Result> {
  return guard(async () => {
    const db = await adminDb();
    const fb = text(input.facebook_url, "رابط فيسبوك", false);
    if (fb && !/^https:\/\/(www\.|m\.)?(facebook|fb)\.com\//i.test(fb))
      throw new Problem("رابط فيسبوك يجب أن يبدأ بـ https://www.facebook.com/");
    must(
      await db
        .from("settings")
        .update({
          shop_name: text(input.shop_name, "اسم المحل"),
          slogan: text(input.slogan, "الجملة الرئيسية"),
          address: text(input.address, "العنوان", false),
          hours: text(input.hours, "أوقات العمل", false),
          phone: text(input.phone, "رقم الهاتف", false),
          facebook_url: fb,
          announcement_enabled: !!input.announcement_enabled,
          announcement_text: text(input.announcement_text, "نص الإعلان", false),
        })
        .eq("id", 1),
      "حفظ المعلومات",
    );
    return done(db, "تم حفظ معلومات المحل");
  });
}

export async function addGalleryPhoto(path: string): Promise<Result> {
  return guard(async () => {
    const db = await adminDb();
    must(await db.from("gallery_photos").insert({ image_path: text(path, "الصورة") }), "إضافة الصورة");
    return done(db, "تمت إضافة صورة لمعرض الأعمال");
  });
}

export async function deleteGalleryPhoto(id: string): Promise<Result> {
  return guard(async () => {
    const db = await adminDb();
    const g = must(await db.from("gallery_photos").select("image_path").eq("id", id).single(), "حذف الصورة");
    must(await db.from("gallery_photos").delete().eq("id", id), "حذف الصورة");
    await removePhoto(db, g.image_path);
    return done(db, "تم حذف صورة من معرض الأعمال");
  });
}
