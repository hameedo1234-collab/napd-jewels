// Shared display helpers for product listings (homepage + category pages).

import { LAUNCH_SALE } from "./saleConfig";

export type ListingProduct = {
  id: string;
  title: string;
  price: number;
  final_price: number | null;
  has_discount: boolean | null;
  discount_percentage: number | null;
  image_url: string | null;
  created_at: string;
  quantity: number | null;
  category_id?: string;
  is_active?: boolean | null;
  is_featured?: boolean | null;
  featured_at?: string | null;
  title_ar?: string | null;
  /** Readable URL path, e.g. "rings/oval-solitaire-ring-12" (DB trigger). */
  path?: string | null;
};

/** Link to a product page: the readable path when the DB has one. */
export function productHref(p: { id: string; path?: string | null }): string {
  return p.path ? `/${p.path}` : `/product/${p.id}`;
}

/** Owner-picked pieces first (in the order they were picked), then newest. */
export function homepageOrder(a: ListingProduct, b: ListingProduct) {
  const fa = !!a.is_featured;
  const fb = !!b.is_featured;
  if (fa !== fb) return fa ? -1 : 1;
  if (fa && fb) {
    return (
      new Date(a.featured_at || 0).getTime() - new Date(b.featured_at || 0).getTime()
    );
  }
  return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
}

export function inStock(p: { quantity: number | null }) {
  return Number(p.quantity || 0) > 0;
}

const shekel = new Intl.NumberFormat("en-US", {
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
});

export function formatPrice(n: number) {
  return `₪${shekel.format(Number(n || 0))}`;
}

/**
 * Listing price. With `launch` on (the 48-hour launch sale), the discount goes
 * up by LAUNCH_SALE.extra points of the original price (e.g. 15% → 30%).
 */
export function priceInfo(p: ListingProduct, launch = false) {
  const basePct = Number(p.discount_percentage || 0);
  const baseDiscount = Boolean(p.has_discount) && basePct > 0;
  const original = Number(p.price);
  const current = baseDiscount ? Number(p.final_price ?? p.price) : original;
  if (!launch) return { hasDiscount: baseDiscount, pct: basePct, original, final: current };
  const final = Math.max(0, Math.round(current - (original * LAUNCH_SALE.extra) / 100));
  const pct = (baseDiscount ? basePct : 0) + LAUNCH_SALE.extra;
  return { hasDiscount: final < original, pct, original, final };
}

// Many products were saved with only their category as the title
// ("RINGS", "NECKLACES"...). Show a readable name until real names are added.
const GENERIC_TITLES: Record<string, string> = {
  RINGS: "Sterling Silver Ring",
  RING: "Sterling Silver Ring",
  NECKLACES: "Sterling Silver Necklace",
  NECLACES: "Sterling Silver Necklace",
  NECKLACE: "Sterling Silver Necklace",
  CHAINS: "Sterling Silver Necklace",
  BRACELETS: "Sterling Silver Bracelet",
  BRACELETES: "Sterling Silver Bracelet",
  BRACELET: "Sterling Silver Bracelet",
  EARRINGS: "Sterling Silver Earrings",
  MOISSANITE: "Moissanite Ring",
  "MOISSANITE RING": "Moissanite Ring",
  "MIOSSANITE RING": "Moissanite Ring",
  MIOSSANITE: "Moissanite Ring",
};

function titleCase(s: string) {
  return s
    .toLowerCase()
    .replace(/\b([a-z])/g, (m) => m.toUpperCase());
}

export function displayTitle(raw: string | null | undefined) {
  const t = (raw || "").trim();
  if (!t) return "Sterling Silver Piece";
  const key = t.toUpperCase().replace(/\s+/g, " ");
  if (GENERIC_TITLES[key]) return GENERIC_TITLES[key];
  // All-caps titles read as shouting in a listing; soften them.
  if (t === t.toUpperCase() && /[A-Z]/.test(t)) return titleCase(t);
  return t;
}

// Arabic fallbacks for pieces that only have a category as their name.
const GENERIC_TITLES_AR: Record<string, string> = {
  RINGS: "خاتم فضة",
  RING: "خاتم فضة",
  NECKLACES: "قلادة فضة",
  NECLACES: "قلادة فضة",
  NECKLACE: "قلادة فضة",
  CHAINS: "قلادة فضة",
  BRACELETS: "سوار فضة",
  BRACELETES: "سوار فضة",
  BRACELET: "سوار فضة",
  EARRINGS: "أقراط فضة",
  MOISSANITE: "خاتم موزنايت",
  "MOISSANITE RING": "خاتم موزنايت",
  "MIOSSANITE RING": "خاتم موزنايت",
  MIOSSANITE: "خاتم موزنايت",
};

/** The product's name in the visitor's language. */
export function productName(
  p: { title: string | null | undefined; title_ar?: string | null },
  lang: "en" | "ar" = "en"
) {
  if (lang === "ar") {
    const ar = (p.title_ar || "").trim();
    // the owner writes moissanite as "موزنايت" everywhere
    if (ar) return ar.replace(/مويسانيت/g, "موزنايت");
    const key = (p.title || "").trim().toUpperCase().replace(/\s+/g, " ");
    if (GENERIC_TITLES_AR[key]) return GENERIC_TITLES_AR[key];
  }
  return displayTitle(p.title);
}
