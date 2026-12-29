"use client";

import { useLang } from "../context/LangContext";
import StorefrontPieces from "./StorefrontPieces";
import Link from "next/link";
import ReferenceArtwork from "./ReferenceArtwork";
import CollectionRotation from "./CollectionRotation";
import ChristmasHero from "./ChristmasHero";
import ChristmasDoodles from "./ChristmasDoodles";
import OccasionCountdown from "./OccasionCountdown";
import { useOccasion } from "../context/OccasionContext";
import { isLight } from "@/lib/occasion";
import LightHome from "./light/LightHome";

const COLLECTIONS = [
  { ar: "خواتم", name: "Rings", href: "/rings", region: "rings", category: "RINGS" },
  { ar: "قلائد", name: "Necklaces", href: "/chains", region: "necklaces", category: "CHAINS" },
  { ar: "موزنايت", name: "Moissanite", href: "/moissanite", region: "earrings", category: "MOISSANITE" },
  { ar: "أساور", name: "Bracelets", href: "/bracelets", region: "bracelets", category: "BRACELETS" },
] as const;

export default function ReferenceHome() {
  const { lang } = useLang();
  const ar = lang === "ar";
  const occasion = useOccasion();
  const xmas = occasion?.theme === "christmas";
  if (isLight(occasion)) return <LightHome />;
  return <div className={xmas ? "ed4-page ed4-xmas" : "ed4-page"} lang="en" dir="ltr">
    {xmas && occasion ? <ChristmasHero occasion={occasion} lang={lang} /> : <section className="ed4-hero" aria-labelledby="ed4-title">
      <div className="ed4-portrait"><ReferenceArtwork region="hero" label="NAPD monochrome jewelry editorial portrait" /></div>
      <div className="ed4-copy"><span className="ed4-eyebrow">NAPD / STERLING SILVER 925</span><h1 id="ed4-title"><span>SILVER</span><span>LIVES</span><span>BOLDER</span></h1><p lang={lang} dir={ar ? "rtl" : "ltr"}>{ar ? <>فضة وموزنايت.<br />تفاصيل تعبّر عنك، لكل يوم.</> : <>Everyday pieces.<br />A little more you.</>}</p><Link href="#pieces" className="ed4-shop-button">{ar ? "اكتشف القطع" : "Discover the pieces"}</Link></div>
    </section>}
    <nav id="collection" className="ed4-collection-strip" aria-label="Shop by collection">{COLLECTIONS.map(({ ar: nameAr, name, href, region, category }) => <Link href={href} key={region} className="ed4-collection-link"><div className="ed4-collection-photo"><CollectionRotation category={category} label={ar ? nameAr : name} /></div><span lang={lang}>{ar ? nameAr : name}</span></Link>)}</nav>
    {xmas && occasion && <section className="xm-band" dir={ar ? "rtl" : "ltr"} lang={lang} aria-labelledby="xm-band-title">
      <ChristmasDoodles className="xm-doodles" id="xm-doodles" />
      <span className="xm-band-script" lang="en" dir="ltr">Season&rsquo;s Gifts</span>
      <h2 id="xm-band-title">{ar ? "عروض الكريسماس" : "THE CHRISTMAS SALE"}</h2>
      <span aria-hidden="true" className="xm-rule" />
      <p>{ar ? "خصومات على قطع مختارة من الفضة والموزنايت حتى نهاية السنة. تصل كل قطعة في علبة هدايا نبض، مع ضمان لمدة عام." : "Selected silver and moissanite pieces, reduced until the end of the year. Every piece arrives in the NAPD gift box, with a one-year warranty."}</p>
      <Link href="#pieces" className="xm-pill">{ar ? "تصفّح القطع المخفّضة" : "SEE THE REDUCED PIECES"}</Link>
    </section>}
    <StorefrontPieces />
    <section className="ed4-contact" dir={ar ? "rtl" : "ltr"} lang={lang} aria-label={ar ? "نبض، معك في الاختيار" : "Here to help you choose"}>
      <div><span className="ed4-eyebrow">NAPD / RAMALLAH</span><h2>{ar ? "قطعتك، كما تحب." : "Find your kind of silver."}</h2><p>{ar ? "هل تحتاج إلى مساعدة في الاختيار؟ تواصل معنا، ويسعدنا أن نساعدك في إيجاد القطعة المناسبة." : "Need a hand choosing? Talk to us and find the piece that feels right."}</p><a href="https://wa.me/972593255260" target="_blank" rel="noopener noreferrer" className="ed4-shop-button">{ar ? "احكي معنا على واتساب" : "Talk to us on WhatsApp"}</a></div>
      <div><p>{ar ? "رام الله – شارع الإرسال – سيتي مول – الطابق الأول" : "Al-Ersal Street, City Mall, first floor, Ramallah"}</p><a href="tel:0593255260" dir="ltr">0593255260</a><p>{ar ? "فضة إسترلينية 925 وموزنايت. ضمان وفق سياسة نبض." : "Sterling silver 925 & moissanite. NAPD warranty policy applies."}</p></div>
    </section>
  </div>;
}
