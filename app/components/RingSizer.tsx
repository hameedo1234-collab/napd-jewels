"use client";

// Ring size finder for shoppers who don't know their size.
// The shopper lays a ring she owns on the screen and fits the circle to its
// inner edge; the inner diameter in mm gives the shop's size (15–19 = inner
// diameter in millimetres, rounded). The screen's real scale comes from the
// device (lib/screenScale.ts): exact on known iPhones, an estimate elsewhere,
// in which case the result says so. Pinch-zoom is undone so the circle keeps
// its real size.

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { useLang } from "../context/LangContext";
import { screenScale, type ScreenScale } from "@/lib/screenScale";

const SHOP_SIZES = [15, 16, 17, 18, 19];
const PILL =
  "block w-full rounded-full bg-[#111] py-4 text-center text-[12px] uppercase tracking-[0.2em] text-white active:opacity-80";
const WHATSAPP_URL = "https://wa.me/972593255260";

// What the shop's size number means. "diameter": size = inner diameter in mm
// (17 = 17 mm). "israeli": the Israeli / Italian scale, size = inner
// circumference in mm − 40 (17 = 57 mm around, 18.1 mm across).
const SIZE_SYSTEM: "diameter" | "israeli" = "diameter";

export function sizeFromDiameter(mm: number): number | null {
  const s = SIZE_SYSTEM === "israeli" ? Math.round(Math.PI * mm - 40) : Math.round(mm);
  return SHOP_SIZES.includes(s) ? s : null;
}

const TXT = {
  ar: {
    open: "لا تعرف مقاسك؟ اعرفه هنا",
    title: "اعرف مقاس خاتمك",
    body: "ضع خاتمًا يناسب إصبعك فوق الدائرة، ثم كبّر الدائرة أو صغّرها حتى يطابق خطّها الحافة الداخلية للخاتم.",
    diameter: "القطر الداخلي",
    mm: "ملم",
    yourSize: "مقاسك",
    outside: "هذا المقاس خارج المقاسات المتوفرة لدينا (من 15 إلى 19). راسلنا عبر واتساب وسنساعدك.",
    pick: "اختر المقاس",
    done: "تمّ",
    note: "إذا كان مقاسك بين مقاسين، فاختر الأكبر.",
    estimate: "القياس على هذا الجهاز تقريبي. للتأكد من مقاسك راسلنا عبر",
    whatsapp: "واتساب",
    close: "إغلاق",
    smaller: "تصغير",
    bigger: "تكبير",
  },
  en: {
    open: "Not sure of your size? Find it here",
    title: "Find your ring size",
    body: "Lay a ring that fits you on the circle, and resize the circle until its line meets the ring's inner edge.",
    diameter: "Inner diameter",
    mm: "mm",
    yourSize: "Your size",
    outside: "This size is outside our range (15 to 19). Message us on WhatsApp and we'll help.",
    pick: "Choose size",
    done: "Done",
    note: "If you are between two sizes, choose the larger one.",
    estimate: "On this device the measurement is approximate. To be sure of your size, message us on",
    whatsapp: "WhatsApp",
    close: "Close",
    smaller: "Smaller",
    bigger: "Bigger",
  },
};

function Stepper({
  onMinus,
  onPlus,
  minusLabel,
  plusLabel,
  children,
}: {
  onMinus: () => void;
  onPlus: () => void;
  minusLabel: string;
  plusLabel: string;
  children: React.ReactNode;
}) {
  const btn =
    "h-11 w-11 shrink-0 rounded-full border border-napd-ink/20 text-lg text-napd-ink active:bg-napd-ink/5";
  return (
    <div className="flex items-center gap-3" dir="ltr">
      <button type="button" onClick={onMinus} aria-label={minusLabel} className={btn}>
        −
      </button>
      <div className="flex-1">{children}</div>
      <button type="button" onClick={onPlus} aria-label={plusLabel} className={btn}>
        +
      </button>
    </div>
  );
}

export default function RingSizer({
  onPick,
  className = "",
}: {
  /** Called with the found size (e.g. "17") when the shopper picks it. */
  onPick?: (size: string) => void;
  className?: string;
}) {
  const { lang } = useLang();
  const ar = lang === "ar";
  const T = ar ? TXT.ar : TXT.en;

  const [open, setOpen] = useState(false);
  const [scale, setScale] = useState<ScreenScale | null>(null);
  const [zoom, setZoom] = useState(1);
  const [diameterMm, setDiameterMm] = useState(17);

  useEffect(() => {
    if (!open) return;
    setScale(screenScale());
    const vv = window.visualViewport;
    const read = () => setZoom(vv?.scale ?? 1);
    read();
    vv?.addEventListener("resize", read);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => {
      vv?.removeEventListener("resize", read);
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const circlePx = scale ? (diameterMm * scale.pxPerMm) / zoom : 0;
  const size = sizeFromDiameter(diameterMm);
  const step = (d: number) =>
    setDiameterMm((v) => Math.min(23, Math.max(12, Math.round((v + d) * 10) / 10)));

  const modal = open ? (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={T.title}
      dir={ar ? "rtl" : "ltr"}
      lang={lang}
      className="fixed inset-0 z-[1000] flex flex-col overflow-y-auto bg-white text-napd-ink"
    >
      <div className="sticky top-0 z-10 flex items-center justify-between border-b border-napd-ink/10 bg-white px-5 py-4">
        <p className="napd-caps text-[12px] tracking-[0.18em]">{T.title}</p>
        <button
          type="button"
          onClick={() => setOpen(false)}
          aria-label={T.close}
          className="h-9 w-9 rounded-full text-xl leading-none text-napd-ink/70 hover:bg-napd-ink/5"
        >
          ×
        </button>
      </div>

      <div className="mx-auto w-full max-w-xl flex-1 px-5 pb-10 pt-6">
        <p className="text-[15px] leading-relaxed">{T.body}</p>

        <div className="mt-6 flex items-center justify-center" style={{ minHeight: Math.max(circlePx + 48, 170) }}>
          <div
            className="relative rounded-full"
            style={{
              width: circlePx,
              height: circlePx,
              boxShadow: "0 0 0 1.5px #111, 0 0 0 9px rgba(17,17,17,0.06)",
            }}
          >
            <span className="absolute left-1/2 top-1/2 h-px w-3 -translate-x-1/2 bg-napd-ink/40" />
            <span className="absolute left-1/2 top-1/2 h-3 w-px -translate-y-1/2 bg-napd-ink/40" />
          </div>
        </div>

        <div className="mt-2">
          <Stepper onMinus={() => step(-0.1)} onPlus={() => step(0.1)} minusLabel={T.smaller} plusLabel={T.bigger}>
            <input
              type="range"
              min={12}
              max={23}
              step={0.1}
              value={diameterMm}
              onChange={(e) => setDiameterMm(Number(e.target.value))}
              className="w-full accent-[#111]"
              aria-label={T.diameter}
            />
          </Stepper>
        </div>

        <div className="mt-6 rounded-2xl border border-napd-ink/10 p-5 text-center">
          <p className="text-[12px] text-napd-muted">
            {T.diameter}: <bdi dir="ltr" className="tabular-nums">{diameterMm.toFixed(1)}</bdi> {T.mm}
          </p>
          {size ? (
            <>
              <p className="mt-2 text-[13px] uppercase tracking-[0.2em] text-napd-muted">{T.yourSize}</p>
              <p className="mt-1 text-5xl font-light tabular-nums">{size}</p>
              <button
                type="button"
                onClick={() => {
                  onPick?.(String(size));
                  setOpen(false);
                }}
                className={`${PILL} mt-5`}
              >
                {onPick ? `${T.pick} ${size}` : T.done}
              </button>
            </>
          ) : (
            <p className="mt-3 text-[14px] leading-relaxed">{T.outside}</p>
          )}
          <p className="mt-4 text-[12px] leading-relaxed text-napd-muted">{T.note}</p>
          {scale && !scale.exact ? (
            <p className="mt-2 text-[12px] leading-relaxed text-napd-muted">
              {T.estimate}{" "}
              <a href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4">
                {T.whatsapp}
              </a>
            </p>
          ) : null}
        </div>
      </div>
    </div>
  ) : null;

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className={`text-[13px] text-napd-ink underline decoration-napd-ink/30 underline-offset-4 hover:decoration-napd-ink ${className}`}
      >
        {T.open}
      </button>
      {modal && typeof document !== "undefined" ? createPortal(modal, document.body) : null}
    </>
  );
}
