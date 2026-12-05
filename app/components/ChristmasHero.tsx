"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { supabase } from "@/lib/supabase";
import { productName, priceInfo, formatPrice, type ListingProduct } from "@/lib/productDisplay";
import type { Occasion } from "@/lib/occasion";
import OccasionCountdown from "./OccasionCountdown";

/**
 * The Christmas hero in a quiet luxury style: the shop's own product
 * photography, large, on the page white, cross-fading between featured
 * pieces; restrained type with a script "Merry Christmas" and one red rule.
 * The photo leans gently toward the pointer or finger.
 */
export default function ChristmasHero({ occasion, lang }: { occasion: Occasion; lang: "ar" | "en" }) {
  const ar = lang === "ar";
  const [pieces, setPieces] = useState<ListingProduct[]>([]);
  const [index, setIndex] = useState(0);
  const stage = useRef<HTMLDivElement>(null);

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
    const id = window.setInterval(() => setIndex((i) => (i + 1) % pieces.length), 5200);
    return () => window.clearInterval(id);
  }, [pieces.length]);

  // a gentle lean toward the pointer or finger
  useEffect(() => {
    const el = stage.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0;
    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        el.style.setProperty("--lx", `${(x * 14).toFixed(2)}px`);
        el.style.setProperty("--ly", `${(y * 10).toFixed(2)}px`);
        el.style.setProperty("--rx", `${(-y * 4).toFixed(2)}deg`);
        el.style.setProperty("--ry", `${(x * 5).toFixed(2)}deg`);
      });
    };
    const leave = () => { ["--lx", "--ly", "--rx", "--ry"].forEach((p) => el.style.setProperty(p, "0")); };
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerleave", leave);
    return () => { el.removeEventListener("pointermove", move); el.removeEventListener("pointerleave", leave); cancelAnimationFrame(raf); };
  }, []);

  const current = pieces[index];
  const price = current ? priceInfo(current) : null;

  return (
    <section id="occasion" className="xl-hero" aria-labelledby="ed4-title">
      <div ref={stage} className="xl-hero-media">
        <div className="xl-hero-frame">
          {pieces.map((p, i) => (
            <Image
              key={p.id}
              src={p.image_url || "/hero.jpeg"}
              alt={i === index ? productName(p, lang) : ""}
              aria-hidden={i !== index}
              fill
              priority={i === 0}
              sizes="(min-width: 1024px) 50vw, 100vw"
              className={`xl-hero-img ${i === index ? "is-current" : ""}`}
            />
          ))}
        </div>
        {current && price && (
          <Link href={`/product/${current.id}`} className="xl-hero-caption" dir={ar ? "rtl" : "ltr"} lang={lang}>
            <span className="xl-hero-name">{productName(current, lang)}</span>
            <span className="xl-hero-price">
              <bdi>{formatPrice(price.final)}</bdi>
              {price.hasDiscount && <s>{formatPrice(price.original)}</s>}
            </span>
          </Link>
        )}
        {pieces.length > 1 && (
          <div className="xl-hero-dots" role="tablist" aria-label={ar ? "القطع" : "Pieces"}>
            {pieces.map((p, i) => (
              <button key={p.id} type="button" role="tab" aria-selected={i === index} aria-label={productName(p, lang)} onClick={() => setIndex(i)} />
            ))}
          </div>
        )}
      </div>

      <div className="xl-hero-copy" dir={ar ? "rtl" : "ltr"} lang={lang}>
        <span className="xl-kicker">NAPD · CHRISTMAS {occasion.occasion_date.slice(0, 4)}</span>
        <span className="xl-script" lang="en" dir="ltr">Merry Christmas</span>
        <h1 id="ed4-title">{ar ? "هدية بتضل للعمر" : "THE GIFT OF SILVER"}</h1>
        <span aria-hidden="true" className="xl-rule" />
        <p>{ar ? "فضة إسترلينية 925 ومويسانيت، مختارة قطعة قطعة. عروض الكريسماس على قطع مختارة، وكل هدية بتوصل بعلبة نبض." : "Sterling silver 925 and moissanite, chosen piece by piece. Christmas prices on selected pieces, each one in the NAPD gift box."}</p>
        <OccasionCountdown occasion={occasion} variant="inline" className="xl-count" />
        <div className="xl-actions">
          <Link href="#pieces" className="xl-button">{ar ? "تسوّقي هدايا الكريسماس" : "SHOP CHRISTMAS GIFTS"}</Link>
          <a href="https://wa.me/972593255260" target="_blank" rel="noopener noreferrer" className="xl-link">{ar ? "اطلبي على واتساب" : "ORDER ON WHATSAPP"}</a>
        </div>
      </div>
    </section>
  );
}
