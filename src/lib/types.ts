export type ArtKind =
  | "bouquet"
  | "choco"
  | "box"
  | "balloon"
  | "basket"
  | "bag"
  | "tray"
  | "ribbon"
  | "combo";

export const ART_KINDS: { id: ArtKind; name: string }[] = [
  { id: "bouquet", name: "باقة ورد" },
  { id: "combo", name: "ورد مع صندوق" },
  { id: "choco", name: "بوكيه شوكولاتة" },
  { id: "box", name: "صندوق هدية" },
  { id: "balloon", name: "صندوق مع بالون" },
  { id: "basket", name: "سلة" },
  { id: "tray", name: "صينية" },
  { id: "bag", name: "كيس" },
  { id: "ribbon", name: "شريط" },
];

export interface Category {
  id: string;
  name: string;
  sort: number;
}

export interface ProductRow {
  id: string;
  name: string;
  category_id: string;
  price: number;
  unit: string;
  note: string;
  image_path: string | null;
  art_kind: ArtKind;
  art_paper: string;
  art_a: string;
  art_b: string;
  bg: string;
  is_new: boolean;
  available: boolean;
  sort: number;
}

export interface DealRow {
  id: string;
  product_id: string;
  deal_price: number;
  active: boolean;
}

export interface WrapService {
  id: string;
  name: string;
  price: number;
  sort: number;
}

export interface BundleRow {
  id: string;
  name: string;
  price: number;
  active: boolean;
  art_kind: ArtKind;
  art_a: string;
  art_b: string;
  bg: string;
  sort: number;
}

export interface BundleItemRow {
  id: string;
  bundle_id: string;
  product_id: string | null;
  wrap_service_id: string | null;
  sort: number;
}

export interface Settings {
  shop_name: string;
  slogan: string;
  address: string;
  hours: string;
  phone: string;
  facebook_url: string;
  announcement_enabled: boolean;
  announcement_text: string;
  featured_deal_id: string | null;
}

/** A product as the shop window shows it: the deal price is the selling price. */
export interface Product extends ProductRow {
  photo: string | null;
  sell: number;
  old: number | null;
}

export interface Deal {
  id: string;
  product: Product;
  price: number;
  old: number;
  save: number;
  pct: number;
}

export interface Bundle extends BundleRow {
  items: { name: string; price: number }[];
  total: number;
  save: number;
  best: boolean;
}
