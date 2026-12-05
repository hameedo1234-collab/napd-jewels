"use client";

import { useLang } from "../context/LangContext";
import StorefrontPieces from "./StorefrontPieces";
import Link from "next/link";
import ReferenceArtwork from "./ReferenceArtwork";
import CollectionRotation from "./CollectionRotation";
import { ChristmasTree, HangingBaubles, SaleSeal, Snowflake } from "./ChristmasArt";
import OccasionCountdown from "./OccasionCountdown";
import { useOccasion } from "../context/OccasionContext";

const COLLECTIONS = [
  { ar: "خواتم", name: "Rings", href: "/rings", region: "rings", category: "RINGS" },
  { ar: "سناسل", name: "Necklaces", href: "/chains", region: "necklaces", category: "CHAINS" },
  { ar: "مويسانيت", name: "Moissanite", href: "/moissanite", region: "earrings", category: "MOISSANITE" },
  { ar: "أساور", name: "Bracelets", href: "/bracelets", region: "bracelets", category: "BRACELETS" },
] as const;

export default function ReferenceHome() {
  const { lang } = useLang();
  const ar = lang === "ar";
  const occasion = useOccasion();
  const xmas = occasion?.theme === "christmas";
  return <div className={xmas ? "ed4-page ed4-xmas" : "ed4-page"} lang="en" dir="ltr">
    <section id={xmas ? "occasion" : undefined} className="ed4-hero" aria-labelledby="ed4-title">
      <div className="ed4-portrait"><ReferenceArtwork region="hero" label="NAPD monochrome jewelry editorial portrait" />{xmas && <SaleSeal ar={ar} className="xm-seal" />}</div>
      {xmas && occasion ? <div className="ed4-copy">
        <span aria-hidden="true" className="ed4-snow" />
        <HangingBaubles className="xm-baubles" />
        <span className="ed4-eyebrow">NAPD <i>✦</i> CHRISTMAS {occasion.occasion_date.slice(0, 4)}</span>
        <h1 id="ed4-title"><span>SILVER</span><span>UNDER THE</span><span>TREE</span></h1>
        <p lang={lang} dir={ar ? "rtl" : "ltr"}>{ar ? <>هدية الكريسماس من نبض.<br />فضة ومويسانيت، بتضل معها طول العمر.</> : <>The Christmas gift from NAPD.<br />Silver and moissanite, kept for a lifetime.</>}</p>
        <OccasionCountdown occasion={occasion} variant="inline" className="ed4-xmas-count" />
        <Link href="#pieces" className="ed4-shop-button">{ar ? "تسوّقي عروض الكريسماس" : "Shop the Christmas sale"}</Link>
      </div> : <div className="ed4-copy"><span className="ed4-eyebrow">NAPD / STERLING SILVER 925</span><h1 id="ed4-title"><span>SILVER</span><span>LIVES</span><span>BOLDER</span></h1><p lang={lang} dir={ar ? "rtl" : "ltr"}>{ar ? <>فضة ومويسانيت.<br />تفاصيل بتشبهك، لكل يوم.</> : <>Everyday pieces.<br />A little more you.</>}</p><Link href="#pieces" className="ed4-shop-button">{ar ? "اكتشفي القطع" : "Discover the pieces"}</Link></div>}
    </section>
    <nav id="collection" className="ed4-collection-strip" aria-label="Shop by collection">{COLLECTIONS.map(({ ar: nameAr, name, href, region, category }) => <Link href={href} key={region} className="ed4-collection-link"><div className="ed4-collection-photo"><CollectionRotation category={category} label={ar ? nameAr : name} /></div><span lang={lang}>{ar ? nameAr : name}</span></Link>)}</nav>
    {xmas && occasion && <section className="xm-band" dir={ar ? "rtl" : "ltr"} lang={lang} aria-labelledby="xm-band-title">
      <span aria-hidden="true" className="xm-stripe" />
      <div className="xm-band-inner">
        <ChristmasTree className="xm-tree" />
        <div className="xm-band-copy">
          <span className="xm-band-eyebrow"><Snowflake className="xm-flake" />{ar ? "عيد ميلاد مجيد" : "MERRY CHRISTMAS"}<Snowflake className="xm-flake" /></span>
          <h2 id="xm-band-title">{ar ? "عروض الكريسماس" : "The Christmas Sale"}</h2>
          <p>{ar ? "خصومات على قطع مختارة من الفضة والمويسانيت، لحد ليلة الميلاد. كل قطعة بتوصل بعلبة هدية نبض." : "Selected silver and moissanite pieces, reduced until Christmas Eve. Every piece arrives in the NAPD gift box."}</p>
          <div className="xm-band-meta"><OccasionCountdown occasion={occasion} variant="inline" className="xm-band-count" /><span aria-hidden="true">✦</span><span>{ar ? "كفالة سنة على كل قطعة" : "1-year warranty on every piece"}</span></div>
          <Link href="#pieces" className="xm-band-button">{ar ? "شوفي القطع المخفّضة" : "See the reduced pieces"}</Link>
        </div>
      </div>
      <span aria-hidden="true" className="xm-stripe" />
    </section>}
    <StorefrontPieces />
    <section className="ed4-contact" dir={ar ? "rtl" : "ltr"} lang={lang} aria-label={ar ? "نبض، معك بالاختيار" : "Here to help you choose"}>
      <div><span className="ed4-eyebrow">NAPD / RAMALLAH</span><h2>{ar ? "قطعتك، على ذوقك." : "Find your kind of silver."}</h2><p>{ar ? "بدك مساعدة بالاختيار؟ احكي معنا، وبنساعدك تلاقي القطعة المناسبة." : "Need a hand choosing? Talk to us and find the piece that feels right."}</p><a href="https://wa.me/972593255260" target="_blank" rel="noopener noreferrer" className="ed4-shop-button">{ar ? "احكي معنا على واتساب" : "Talk to us on WhatsApp"}</a></div>
      <div><p>{ar ? "رام الله – شارع الإرسال – سيتي مول – الطابق الأول" : "Al-Ersal Street, City Mall, first floor, Ramallah"}</p><a href="tel:0593255260" dir="ltr">0593255260</a><p>{ar ? "فضة إسترلينية 925 ومويسانيت. كفالة حسب سياسة نبض." : "Sterling silver 925 & moissanite. NAPD warranty policy applies."}</p></div>
    </section>
  </div>;
}
