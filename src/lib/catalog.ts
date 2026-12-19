import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import { photoUrl } from "./supabase/env";
import { money, pctOff } from "./format";
import type {
  Bundle,
  BundleItemRow,
  BundleRow,
  Category,
  Deal,
  DealRow,
  Product,
  ProductRow,
  Settings,
  WrapService,
} from "./types";

export interface Catalog {
  settings: Settings;
  categories: Category[];
  products: Product[];
  dealRows: DealRow[];
  deals: Deal[];
  featured: Deal | null;
  wraps: WrapService[];
  bundleRows: BundleRow[];
  bundleItems: BundleItemRow[];
  bundles: Bundle[];
  gallery: { id: string; image_path: string; caption: string; url: string }[];
  announcement: string;
}

const num = (v: unknown) => Number(v) || 0;

function check<T>(res: { data: T | null; error: { message: string } | null }, what: string): T {
  if (res.error) throw new Error(`Could not load ${what}: ${res.error.message}`);
  return res.data as T;
}

/** Loads everything the shop window and the admin panel need in one round of queries. */
export async function loadCatalog(db: SupabaseClient): Promise<Catalog> {
  const [s, c, p, d, w, b, bi, g] = await Promise.all([
    db.from("settings").select("*").eq("id", 1).single(),
    db.from("categories").select("*").order("sort"),
    db.from("products").select("*").order("sort").order("created_at"),
    db.from("deals").select("*").order("created_at"),
    db.from("wrap_services").select("*").order("sort"),
    db.from("bundles").select("*").order("sort").order("created_at"),
    db.from("bundle_items").select("*").order("sort"),
    db.from("gallery_photos").select("*").order("sort").order("created_at", { ascending: false }),
  ]);
  const gallery = check<{ id: string; image_path: string; caption: string }[]>(g, "gallery").map((x) => ({
    ...x,
    url: photoUrl(x.image_path)!,
  }));
  const settings = check<Settings>(s, "settings");
  const categories = check<Category[]>(c, "categories");
  const productRows = check<ProductRow[]>(p, "products").map((r) => ({ ...r, price: num(r.price) }));
  const dealRows = check<DealRow[]>(d, "deals").map((r) => ({ ...r, deal_price: num(r.deal_price) }));
  const wraps = check<WrapService[]>(w, "wrapping prices").map((r) => ({ ...r, price: num(r.price) }));
  const bundleRows = check<BundleRow[]>(b, "bundles").map((r) => ({ ...r, price: num(r.price) }));
  const bundleItems = check<BundleItemRow[]>(bi, "bundle items");

  // A deal only counts while it is active and its price is below the normal price.
  const liveDeal = new Map(
    dealRows.filter((x) => x.active && x.deal_price < (productRows.find((r) => r.id === x.product_id)?.price ?? 0)).map((x) => [x.product_id, x]),
  );
  const products: Product[] = productRows.map((r) => {
    const deal = liveDeal.get(r.id);
    return { ...r, photo: photoUrl(r.image_path), sell: deal ? deal.deal_price : r.price, old: deal ? r.price : null };
  });
  const byId = new Map(products.map((x) => [x.id, x]));

  const deals: Deal[] = dealRows
    .filter((x) => liveDeal.get(x.product_id)?.id === x.id)
    .map((x) => {
      const product = byId.get(x.product_id)!;
      return { id: x.id, product, price: x.deal_price, old: product.price, save: product.price - x.deal_price, pct: pctOff(product.price, x.deal_price) };
    })
    .filter((x) => x.product.available);
  const featured = deals.find((x) => x.id === settings.featured_deal_id) ?? null;

  const bundles: Bundle[] = bundleRows.map((row) => {
    const items = bundleItems
      .filter((i) => i.bundle_id === row.id)
      .map((i) => {
        if (i.product_id) {
          const pr = byId.get(i.product_id);
          return pr ? { name: pr.name, price: pr.sell } : null;
        }
        const ws = wraps.find((x) => x.id === i.wrap_service_id);
        return ws ? { name: ws.name, price: ws.price } : null;
      })
      .filter((x): x is { name: string; price: number } => x !== null);
    const total = items.reduce((t, i) => t + i.price, 0);
    return { ...row, items, total, save: total - row.price, best: false };
  });
  const shown = bundles.filter((x) => x.active && x.items.length > 0);
  const maxSave = Math.max(0, ...shown.map((x) => x.save));
  shown.forEach((x) => (x.best = maxSave > 0 && x.save === maxSave));

  const announcement = settings.announcement_text.trim()
    ? settings.announcement_text.trim()
    : featured
      ? `عرض الأسبوع: ${featured.product.name} بـ ${money(featured.price)} د.ل بدل ${money(featured.old)} د.ل`
      : "";

  return { settings, categories, products, dealRows, deals, featured, wraps, bundleRows, bundleItems, bundles, gallery, announcement };
}
