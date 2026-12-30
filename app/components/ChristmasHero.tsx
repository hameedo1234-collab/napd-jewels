"use client";

import { LAUNCH_SALE, useLaunchSale } from "@/lib/launchSale";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { supabase } from "@/lib/supabase";
import { productName, priceInfo, formatPrice, productHref, type ListingProduct } from "@/lib/productDisplay";
import type { Occasion } from "@/lib/occasion";
import OccasionCountdown from "./OccasionCountdown";
import ChristmasDoodles from "./ChristmasDoodles";

/**
 * The Christmas hero: a wine-red banner with faint line-art doodles and
 * soft bokeh; the shop's real pieces sit inside a glass Christmas bauble
 * that hangs from a satin ribbon and sways toward the pointer or finger.
 * Beside it: "Merry Christmas" in a signature script, the best current
 * discount ("UP TO n% SALE") and a red pill button.
 */
export default function ChristmasHero({ occasion, lang }: { occasion: Occasion; lang: "ar" | "en" }) {
  const { active: launch } = useLaunchSale();
  const ar = lang === "ar";
  const [pieces, setPieces] = useState<ListingProduct[]>([]);
  const [index, setIndex] = useState(0);
  const [maxPct, setMaxPct] = useState(0);
  const stage = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let alive = true;
    supabase.from("products")
      .select("id,title,title_ar,price,final_price,has_discount,discount_percentage,image_url,created_at,quantity,is_featured,featured_at,path")
      .eq("is_active", true).gt("quantity", 0).not("image_url", "is", null)
      .order("has_discount", { ascending: false, nullsFirst: false })
      .order("is_featured", { ascending: false, nullsFirst: false })
      .order("created_at", { ascending: false }).limit(5)
      .then(({ data }) => {
        if (!alive || !data) return;
        const list = data as ListingProduct[];
        setPieces(list);
        const best = Math.max(0, ...list.map((p) => (p.has_discount ? Math.round(Number(p.discount_percentage) || 0) : 0)));
        setMaxPct((m) => Math.max(m, best));
      });
    supabase.from("products").select("discount_percentage")
      .eq("is_active", true).eq("has_discount", true).gt("quantity", 0)
      .order("discount_percentage", { ascending: false }).limit(1)
      .then(({ data }) => {
        const pct = Math.round(Number((data as { discount_percentage: number | null }[] | null)?.[0]?.discount_percentage) || 0);
        if (alive && pct > 0) setMaxPct((m) => Math.max(m, pct));
      });
    return () => { alive = false; };
  }, []);

  useEffect(() => {
    if (pieces.length < 2 || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = window.setInterval(() => setIndex((i) => (i + 1) % pieces.length), 4600);
    return () => window.clearInterval(id);
  }, [pieces.length]);

  // the bauble leans toward the pointer or finger
  useEffect(() => {
    const el = stage.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0;
    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => el.style.setProperty("--lean", `${(-x * 7).toFixed(2)}deg`));
    };
    const leave = () => el.style.setProperty("--lean", "0deg");
    const host = el.closest("section") ?? el;
    host.addEventListener("pointermove", move as EventListener);
    host.addEventListener("pointerleave", leave);
    return () => { host.removeEventListener("pointermove", move as EventListener); host.removeEventListener("pointerleave", leave); cancelAnimationFrame(raf); };
  }, []);

  const current = pieces[index];
  const price = current ? priceInfo(current, launch) : null;

  return (
    <section id="occasion" className="xv-hero" aria-labelledby="ed4-title">
      <span className="xv-bokeh" aria-hidden="true" />
      <ChristmasDoodles className="xv-doodles" />

      <div className="xv-inner">
        <div ref={stage} className="xv-stage">
          <div className="xv-hang">
            <span className="xv-ribbon" aria-hidden="true" />
            <svg className="xv-bow" viewBox="0 0 220 130" aria-hidden="true">
              <defs>
                <linearGradient id="xv-satin" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0" stopColor="#d4243c" />
                  <stop offset=".45" stopColor="#9c0f22" />
                  <stop offset="1" stopColor="#5e0612" />
                </linearGradient>
                <linearGradient id="xv-satin-hi" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0" stopColor="#ff8a96" stopOpacity=".75" />
                  <stop offset=".5" stopColor="#ff8a96" stopOpacity="0" />
                </linearGradient>
              </defs>
              {/* tails */}
              <path d="M104 58 C92 80 78 104 62 126 L80 122 L88 130 C98 104 106 82 110 62 Z" fill="url(#xv-satin)" />
              <path d="M116 58 C128 80 142 104 158 126 L140 122 L132 130 C122 104 114 82 110 62 Z" fill="url(#xv-satin)" />
              {/* loops */}
              <path d="M108 52 C84 20 34 6 22 30 C12 52 50 70 104 62 Z" fill="url(#xv-satin)" />
              <path d="M112 52 C136 20 186 6 198 30 C208 52 170 70 116 62 Z" fill="url(#xv-satin)" />
              <path d="M104 56 C82 30 46 20 34 32 C52 30 80 40 104 56 Z" fill="#4a040d" opacity=".55" />
              <path d="M116 56 C138 30 174 20 186 32 C168 30 140 40 116 56 Z" fill="#4a040d" opacity=".55" />
              <path d="M30 26 C44 14 76 18 98 44 C74 26 50 22 30 26 Z" fill="url(#xv-satin-hi)" />
              <path d="M190 26 C176 14 144 18 122 44 C146 26 170 22 190 26 Z" fill="url(#xv-satin-hi)" />
              {/* knot */}
              <rect x="98" y="44" width="24" height="24" rx="8" fill="url(#xv-satin)" />
              <rect x="101" y="47" width="10" height="6" rx="3" fill="#ff9aa5" opacity=".45" />
            </svg>
            <span className="xv-cap" aria-hidden="true" />
            <div className="xv-ball">
              {pieces.map((p, i) => (
                <Image
                  key={p.id}
                  src={p.image_url || "/hero.jpeg"}
                  alt={i === index ? productName(p, lang) : ""}
                  aria-hidden={i !== index}
                  fill
                  priority={i === 0}
                  sizes="(min-width: 1024px) 420px, 300px"
                  className={`xv-piece ${i === index ? "is-current" : ""}`}
                />
              ))}
              <span className="xv-snow" aria-hidden="true" />
              <span className="xv-glass" aria-hidden="true" />
            </div>
          </div>
          {current && price && (
            <Link href={productHref(current)} className="xv-caption" dir={ar ? "rtl" : "ltr"} lang={lang}>
              <span className="xv-caption-name">{productName(current, lang)}</span>
              <span className="xv-caption-price">
                <bdi>{formatPrice(price.final)}</bdi>
                {price.hasDiscount && <s>{formatPrice(price.original)}</s>}
              </span>
            </Link>
          )}
        </div>

        <div className="xv-copy" dir={ar ? "rtl" : "ltr"} lang={lang}>
          <span className="xv-greeting" lang="en" dir="ltr">
            <span className="xv-merry">Merry</span>
            <span className="xv-script">Christmas</span>
          </span>
          {maxPct > 0 && (
            <span className="xv-offer" lang="en" dir="ltr">
              <span className="xv-upto">UP TO</span>
              <b>{maxPct + (launch ? LAUNCH_SALE.extra : 0)}%</b>
              <span className="xv-sale">SALE</span>
            </span>
          )}
          <h1 id="ed4-title">{ar ? "عروض الكريسماس" : "THE CHRISTMAS SALE"}</h1>
          <p>{ar ? "فضة إسترلينية عيار 925 وأحجار موزنايت بأسعار خاصة حتى نهاية السنة، وتصل كل هدية في علبة نبض الفاخرة." : "Sterling silver 925 and moissanite, on sale until the end of the year. Every gift arrives in the NAPD box."}</p>
          <Link href="#pieces" className="xv-pill">{ar ? "تسوّق الآن" : "SHOP NOW"}</Link>
          <OccasionCountdown occasion={occasion} variant="inline" className="xv-count" />
        </div>
      </div>
    </section>
  );
}
