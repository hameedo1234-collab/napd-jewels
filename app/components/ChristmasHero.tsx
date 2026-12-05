"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { supabase } from "@/lib/supabase";
import { productName, priceInfo, formatPrice, type ListingProduct } from "@/lib/productDisplay";
import type { Occasion } from "@/lib/occasion";
import OccasionCountdown from "./OccasionCountdown";
import ChristmasLights from "./ChristmasLights";

/**
 * The Christmas hero: a black night scene with a tree of glowing lights,
 * string lights across the top, snow and Santa's sleigh flying past
 * (ChristmasLights + the sleigh), the greeting, and a gift card that
 * cycles through real pieces from the shop with their Christmas prices.
 */
export default function ChristmasHero({ occasion, lang }: { occasion: Occasion; lang: "ar" | "en" }) {
  const ar = lang === "ar";
  const [pieces, setPieces] = useState<ListingProduct[]>([]);
  const [index, setIndex] = useState(0);

  useEffect(() => {
    let alive = true;
    supabase.from("products")
      .select("id,title,title_ar,price,final_price,has_discount,discount_percentage,image_url,created_at,quantity,is_featured,featured_at")
      .eq("is_active", true).gt("quantity", 0).not("image_url", "is", null)
      .order("is_featured", { ascending: false, nullsFirst: false })
      .order("has_discount", { ascending: false, nullsFirst: false })
      .order("created_at", { ascending: false }).limit(4)
      .then(({ data }) => { if (alive && data) setPieces(data as ListingProduct[]); });
    return () => { alive = false; };
  }, []);

  useEffect(() => {
    if (pieces.length < 2 || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = window.setInterval(() => setIndex((i) => (i + 1) % pieces.length), 4200);
    return () => window.clearInterval(id);
  }, [pieces.length]);

  const current = pieces[index];
  const price = current ? priceInfo(current) : null;

  return (
    <section id="occasion" className={`xn-hero ${ar ? "is-rtl" : "is-ltr"}`} aria-labelledby="ed4-title">
      <ChristmasLights className="xn-canvas" rtl={ar} />
      <div className="xn-sleigh" aria-hidden="true"><img src="/xmas/sleigh.png" alt="" width={796} height={226} /></div>

      <div className="xn-copy" dir={ar ? "rtl" : "ltr"} lang={lang}>
        <span className="xn-kicker">NAPD · CHRISTMAS {occasion.occasion_date.slice(0, 4)}</span>
        <span className="xn-script" lang="en" dir="ltr">Merry Christmas</span>
        <h1 id="ed4-title">{ar ? <>هدية بتضل <em>للعمر</em></> : <>THE GIFT <em>OF SILVER</em></>}</h1>
        <p>{ar ? "فضة إسترلينية 925 ومويسانيت، مختارة قطعة قطعة. خصومات الكريسماس على قطع مختارة، وكل هدية بتوصل بعلبة نبض." : "Sterling silver 925 and moissanite, chosen piece by piece. Christmas prices on selected pieces, each one in the NAPD gift box."}</p>
        <OccasionCountdown occasion={occasion} variant="inline" className="xn-count" />
        <div className="xn-actions">
          <Link href="#pieces" className="xn-button">{ar ? "تسوّقي هدايا الكريسماس" : "SHOP CHRISTMAS GIFTS"}</Link>
          <a href="https://wa.me/972593255260" target="_blank" rel="noopener noreferrer" className="xn-link">{ar ? "اطلبي على واتساب" : "ORDER ON WHATSAPP"}</a>
        </div>

        {current && price && (
          <Link href={`/product/${current.id}`} className="xn-gift" aria-label={productName(current, lang)}>
            <span className="xn-gift-photo">
              {pieces.map((p, i) => (
                <Image key={p.id} src={p.image_url || "/hero.jpeg"} alt="" fill sizes="96px" priority={i === 0} className={i === index ? "is-current" : ""} />
              ))}
            </span>
            <span className="xn-gift-text">
              <span className="xn-gift-label">{ar ? "هدية الكريسماس" : "CHRISTMAS GIFT"}</span>
              <span className="xn-gift-name">{productName(current, lang)}</span>
              <span className="xn-gift-price">
                <bdi>{formatPrice(price.final)}</bdi>
                {price.hasDiscount && <s>{formatPrice(price.original)}</s>}
              </span>
            </span>
          </Link>
        )}
      </div>
    </section>
  );
}
