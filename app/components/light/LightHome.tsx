"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef } from "react";
import { useCollection } from "@/lib/useCollection";
import { useScrollProgress } from "@/lib/motion";
import { useLang } from "../../context/LangContext";
import CollectionRotation from "../CollectionRotation";
import ProductCard, { ProductCardSkeleton } from "../ProductCard";
import StorefrontPieces from "../StorefrontPieces";
import Rise, { Words } from "./Rise";

const TILES = [
  { ar: "خواتم", en: "Rings", href: "/rings", category: "RINGS", photo: "/light/rings.jpg", wide: true },
  { ar: "سلاسل", en: "Necklaces", href: "/chains", category: "CHAINS" },
  { ar: "أقراط", en: "Earrings", href: "/earrings", category: "EARRINGS" },
  { ar: "أساور", en: "Bracelets", href: "/bracelets", category: "BRACELETS", wide: true },
] as const;

export default function LightHome() {
  const { lang } = useLang();
  const ar = lang === "ar";
  return (
    <div className="lx" lang={lang} dir={ar ? "rtl" : "ltr"}>
      <Hero ar={ar} />
      <div className="lx-over">
        <Collections ar={ar} />
        <Moissanite ar={ar} />
        <MoissanitePieces ar={ar} />
        <StorefrontPieces />
        <Promises ar={ar} />
      </div>
    </div>
  );
}

/** The photo starts in shade; sunlight crosses it, then the words rise. */
function Hero({ ar }: { ar: boolean }) {
  const ref = useRef<HTMLElement>(null);
  useScrollProgress(ref, "leave");
  return (
    <section ref={ref} className="lx-hero" aria-labelledby="lx-title">
      <div className="lx-hero-photo">
        <Image src="/light/hero.jpg" alt={ar ? "خاتم فضة على يدٍ في ضوء الشمس" : "A silver ring worn in sunlight"} fill priority sizes="(min-width: 900px) 58vw, 100vw" />
        <span className="lx-hero-shade" aria-hidden="true" />
      </div>
      <div className="lx-hero-copy">
        <h1 id="lx-title"><Words text={ar ? "ضوءٌ يلازم يدك" : "Light, worn daily"} /></h1>
        <p>{ar ? "خواتم من الفضة الإسترليني 925 والموزنايت، تُلبس كل يوم." : "Rings in 925 sterling silver and moissanite, made for every day."}</p>
        <Link href="/rings" className="lx-button"><span>{ar ? "تسوّق الآن" : "Shop now"}</span></Link>
      </div>
    </section>
  );
}

function Collections({ ar }: { ar: boolean }) {
  return (
    <section id="collection" className="lx-section">
      <Rise as="words"><h2><Words text={ar ? "اختر ما يناسبك" : "Find what suits you"} /></h2></Rise>
      <Rise delay={120}><p className="lx-lead">{ar ? "خواتم وسلاسل وأقراط وأساور" : "Rings, necklaces, earrings and bracelets"}</p></Rise>
      <div className="lx-tiles">{TILES.map((tile, i) => <Tile key={tile.href} tile={tile} ar={ar} delay={i === 2 ? 110 : 0} />)}</div>
    </section>
  );
}

function Tile({ tile, ar, delay }: { tile: (typeof TILES)[number]; ar: boolean; delay: number }) {
  const ref = useRef<HTMLDivElement>(null);
  useScrollProgress(ref, "through");
  const label = ar ? tile.ar : tile.en;
  const photo = "photo" in tile ? tile.photo : null;
  return (
    <Rise as="unveil" delay={delay} className={"wide" in tile ? "lx-tile is-wide" : "lx-tile"}>
      <Link href={tile.href} className={photo ? "has-photo" : undefined}>
        <div ref={ref} className="lx-tile-media">
          {photo ? <Image src={photo} alt="" fill sizes="(min-width: 900px) 50vw, 100vw" /> : <CollectionRotation category={tile.category} label="" />}
        </div>
        <span className="lx-tile-label">{label}<Arrow /></span>
      </Link>
    </Rise>
  );
}

/** Pinned scene: scrolling moves in on the stone while the facts change. */
function Moissanite({ ar }: { ar: boolean }) {
  const ref = useRef<HTMLElement>(null);
  useScrollProgress(ref, "pin");
  const steps = ar
    ? [["موزنايت", "حجرٌ وُلد من الضوء، على فضة 925"], ["بريقٌ يفوق الألماس", "معامل انكسار الضوء 2.65، مقابل 2.42 للألماس"], ["صلابةٌ لكل يوم", "9.25 على مقياس موس للصلابة"]]
    : [["Moissanite", "A stone made of light, set in 925 silver"], ["More fire than diamond", "Refractive index 2.65, against 2.42 for diamond"], ["Hard enough for every day", "9.25 on the Mohs scale"]];
  return (
    <section ref={ref} className="lx-scene" aria-label={ar ? "موزنايت" : "Moissanite"}>
      <div className="lx-scene-pin">
        <div className="lx-scene-ring"><Image src="/light/moissanite.jpg" alt={ar ? "خاتم موزنايت بيضاوي" : "Oval moissanite ring"} fill sizes="(min-width: 900px) 900px, 170vw" /></div>
        <div className="lx-scene-steps">{steps.map(([title, text], i) => <div key={i} className={`lx-step lx-step-${i}`}><h2>{title}</h2><p>{text}</p></div>)}</div>
        <span className="lx-scene-bar" aria-hidden="true" />
      </div>
    </section>
  );
}

function MoissanitePieces({ ar }: { ar: boolean }) {
  const { items, loading } = useCollection("MOISSANITE");
  if (!loading && !items.length) return null;
  return (
    <section className="lx-section lx-moissanite">
      <div className="lx-heading">
        <Rise as="words"><h2><Words text={ar ? "مجموعة الموزنايت" : "The moissanite edit"} /></h2></Rise>
        <Link href="/moissanite" className="lx-link">{ar ? "عرض الكل" : "View all"}<Arrow /></Link>
      </div>
      <div className="lx-grid" aria-busy={loading}>
        {loading
          ? Array.from({ length: 4 }, (_, i) => <ProductCardSkeleton key={i} />)
          : items.slice(0, 4).map((product, i) => <Rise key={product.id} delay={i * 90}><ProductCard product={product} sizes="(min-width: 900px) 23vw, 45vw" /></Rise>)}
      </div>
    </section>
  );
}

function Promises({ ar }: { ar: boolean }) {
  const rows = ar
    ? [["ضمان لمدة عام", "على كل قطعة"], ["الدفع عند الاستلام", "أو بالبطاقة"], ["اطلب عبر واتساب", "ردٌّ مباشر"]]
    : [["One-year warranty", "On every piece"], ["Cash on delivery", "Or pay by card"], ["Order on WhatsApp", "Talk to us directly"]];
  return <section className="lx-promises" aria-label={ar ? "لماذا نبض" : "Why NAPD"}>{rows.map(([title, note], i) => <Rise key={title} delay={i * 90}><p><strong>{title}</strong><span>{note}</span></p></Rise>)}</section>;
}

export function Arrow() {
  return <svg className="lx-arrow" viewBox="0 0 24 12" aria-hidden="true"><path d="M23 6H1M6 1 1 6l5 5" /></svg>;
}
