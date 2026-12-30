"use client";

// Ring size finder for shoppers who don't know their size.
// 1. Calibrate: a browser can't know the physical screen size, so the shopper
//    matches a frame to a real bank / ID card (ISO ID-1: 85.60 × 53.98 mm).
// 2. Measure: she lays a ring she owns on the screen and fits the circle to
//    its inner edge (or types her finger's circumference from a string).
// 3. The inner diameter in mm gives the shop's size (sizes 15–19 = inner
//    diameter in millimetres, rounded).
// Zoom safety: the calibration stores devicePixelRatio and the pinch-zoom
// scale; if either changes later, the mm scale is corrected for it.

import { useCallback, useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { useLang } from "../context/LangContext";

const CARD_W_MM = 85.6;
const CARD_H_MM = 53.98;
const SHOP_SIZES = [15, 16, 17, 18, 19];
const PILL =
  "block w-full rounded-full bg-[#111] py-4 text-center text-[12px] uppercase tracking-[0.2em] text-white active:opacity-80";
const STORE_KEY = "napd-ring-calibration";

type Calibration = { pxPerMm: number; dpr: number; scale: number; screenW: number };

function viewScale() {
  if (typeof window === "undefined") return 1;
  return window.visualViewport?.scale ?? 1;
}

function loadCalibration(): Calibration | null {
  try {
    const c = JSON.parse(localStorage.getItem(STORE_KEY) || "null") as Calibration | null;
    if (!c || !c.pxPerMm) return null;
    // a different screen (or a different device) needs a new calibration
    if (c.screenW !== window.screen.width) return null;
    return c;
  } catch {
    return null;
  }
}

/** CSS px per mm right now, corrected for zoom since the calibration. */
function effectivePxPerMm(c: Calibration) {
  const dpr = window.devicePixelRatio || 1;
  return c.pxPerMm * (c.dpr / dpr) * (c.scale / viewScale());
}

export function sizeFromDiameter(mm: number): number | null {
  const s = Math.round(mm);
  return SHOP_SIZES.includes(s) ? s : null;
}

const TXT = {
  ar: {
    open: "لا تعرف مقاسك؟ اعرفه هنا",
    title: "اعرف مقاس خاتمك",
    step1: "الخطوة 1 من 2: ضبط الشاشة",
    step1Body:
      "ضع بطاقة بحجم البطاقة البنكية (بطاقة بنك أو هوية) على الشاشة داخل الإطار، ثم كبّر الإطار أو صغّره حتى يطابق حوافّ البطاقة تمامًا.",
    card: "بطاقة",
    next: "تمّ، الإطار مطابق",
    step2: "الخطوة 2 من 2: قياس الخاتم",
    step2Body:
      "ضع خاتمًا يناسب إصبعك فوق الدائرة، ثم كبّر الدائرة أو صغّرها حتى يطابق خطّها الحافة الداخلية للخاتم.",
    diameter: "القطر الداخلي",
    mm: "ملم",
    yourSize: "مقاسك",
    outside: "هذا المقاس خارج المقاسات المتوفرة لدينا (من 15 إلى 19). راسلنا عبر واتساب وسنساعدك.",
    pick: "اختر المقاس",
    done: "تمّ",
    recalibrate: "إعادة ضبط الشاشة",
    noRing: "ليس لديك خاتم؟ لفّ خيطًا حول إصبعك، ثم قِس طوله بالمسطرة:",
    circumference: "محيط الإصبع بالملم",
    use: "احسب",
    note: "النتيجة تقريبية. إذا كان مقاسك بين مقاسين، فاختر الأكبر.",
    close: "إغلاق",
    smaller: "تصغير",
    bigger: "تكبير",
  },
  en: {
    open: "Not sure of your size? Find it here",
    title: "Find your ring size",
    step1: "Step 1 of 2: set up your screen",
    step1Body:
      "Hold any bank-card-sized card (a bank or ID card) against the screen inside the frame, and resize the frame until it matches the card's edges exactly.",
    card: "Card",
    next: "Done, the frame matches",
    step2: "Step 2 of 2: measure a ring",
    step2Body:
      "Lay a ring that fits you on the circle, and resize the circle until the line meets the ring's inner edge.",
    diameter: "Inner diameter",
    mm: "mm",
    yourSize: "Your size",
    outside: "This size is outside our range (15 to 19). Message us on WhatsApp and we'll help.",
    pick: "Choose size",
    done: "Done",
    recalibrate: "Set up the screen again",
    noRing: "No ring at hand? Wrap a string around your finger and measure it with a ruler:",
    circumference: "Finger circumference in mm",
    use: "Calculate",
    note: "The result is approximate. If you are between two sizes, choose the larger one.",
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
  return (
    <div className="flex items-center gap-3" dir="ltr">
      <button
        type="button"
        onClick={onMinus}
        aria-label={minusLabel}
        className="h-11 w-11 shrink-0 rounded-full border border-napd-ink/20 text-lg text-napd-ink active:bg-napd-ink/5"
      >
        −
      </button>
      <div className="flex-1">{children}</div>
      <button
        type="button"
        onClick={onPlus}
        aria-label={plusLabel}
        className="h-11 w-11 shrink-0 rounded-full border border-napd-ink/20 text-lg text-napd-ink active:bg-napd-ink/5"
      >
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
  const [step, setStep] = useState<1 | 2>(1);
  const [cardPx, setCardPx] = useState(320); // card width in CSS px
  const [cal, setCal] = useState<Calibration | null>(null);
  const [diameterMm, setDiameterMm] = useState(17);
  const [circ, setCirc] = useState("");
  const [, setZoomTick] = useState(0);

  // re-render when the shopper pinch-zooms, so the circle keeps its real size
  useEffect(() => {
    if (!open) return;
    const vv = window.visualViewport;
    const bump = () => setZoomTick((n) => n + 1);
    vv?.addEventListener("resize", bump);
    window.addEventListener("resize", bump);
    return () => {
      vv?.removeEventListener("resize", bump);
      window.removeEventListener("resize", bump);
    };
  }, [open]);

  const start = useCallback(() => {
    const saved = loadCalibration();
    setCal(saved);
    setStep(saved ? 2 : 1);
    if (!saved) {
      // start the frame at roughly a card's size for a typical phone
      setCardPx(Math.min(window.innerWidth - 48, 330));
    }
    setOpen(true);
  }, []);

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  function confirmCard() {
    const c: Calibration = {
      pxPerMm: cardPx / CARD_W_MM,
      dpr: window.devicePixelRatio || 1,
      scale: viewScale(),
      screenW: window.screen.width,
    };
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify(c));
    } catch {
      /* private mode: keep it for this visit only */
    }
    setCal(c);
    setStep(2);
  }

  const pxPerMm = cal && typeof window !== "undefined" ? effectivePxPerMm(cal) : 0;
  const circlePx = diameterMm * pxPerMm;
  const size = sizeFromDiameter(diameterMm);
  const maxCardPx = typeof window !== "undefined" ? Math.max(200, window.innerWidth - 24) : 400;

  const modal = open ? (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={T.title}
      dir={ar ? "rtl" : "ltr"}
      lang={lang}
      className="fixed inset-0 z-[1000] flex flex-col overflow-y-auto bg-white text-napd-ink"
      style={{ touchAction: "pan-y" }}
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

      {step === 1 ? (
        <div className="mx-auto w-full max-w-xl flex-1 px-5 pb-10 pt-6">
          <p className="napd-caps text-[11px] text-napd-muted">{T.step1}</p>
          <p className="mt-3 text-[15px] leading-relaxed">{T.step1Body}</p>

          <div className="mt-8 flex justify-center">
            <div
              className="relative rounded-[3.2mm] border-2 border-dashed border-napd-ink/70"
              style={{ width: cardPx, height: (cardPx * CARD_H_MM) / CARD_W_MM }}
            >
              <span className="absolute inset-0 flex items-center justify-center text-[12px] uppercase tracking-[0.2em] text-napd-ink/40">
                {T.card}
              </span>
            </div>
          </div>

          <div className="mt-8">
            <Stepper
              onMinus={() => setCardPx((v) => Math.max(150, v - 1))}
              onPlus={() => setCardPx((v) => Math.min(maxCardPx, v + 1))}
              minusLabel={T.smaller}
              plusLabel={T.bigger}
            >
              <input
                type="range"
                min={150}
                max={maxCardPx}
                step={0.5}
                value={cardPx}
                onChange={(e) => setCardPx(Number(e.target.value))}
                className="w-full accent-[#111]"
                aria-label={T.step1}
              />
            </Stepper>
          </div>

          <button type="button" onClick={confirmCard} className={`${PILL} mt-8`}>
            {T.next}
          </button>
        </div>
      ) : (
        <div className="mx-auto w-full max-w-xl flex-1 px-5 pb-10 pt-6">
          <p className="napd-caps text-[11px] text-napd-muted">{T.step2}</p>
          <p className="mt-3 text-[15px] leading-relaxed">{T.step2Body}</p>

          <div className="mt-6 flex items-center justify-center" style={{ minHeight: Math.max(circlePx + 40, 160) }}>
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
            <Stepper
              onMinus={() => setDiameterMm((v) => Math.max(12, Math.round((v - 0.1) * 10) / 10))}
              onPlus={() => setDiameterMm((v) => Math.min(23, Math.round((v + 0.1) * 10) / 10))}
              minusLabel={T.smaller}
              plusLabel={T.bigger}
            >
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
          </div>

          <div className="mt-8 border-t border-napd-ink/10 pt-6">
            <p className="text-[14px] leading-relaxed">{T.noRing}</p>
            <div className="mt-3 flex gap-2">
              <input
                inputMode="decimal"
                value={circ}
                onChange={(e) => setCirc(e.target.value.replace(/[^0-9.,٠-٩]/g, ""))}
                placeholder={T.circumference}
                className="min-w-0 flex-1 rounded-xl border border-napd-ink/15 p-3"
                dir="ltr"
              />
              <button
                type="button"
                onClick={() => {
                  const n = Number(
                    circ.replace(/[٠-٩]/g, (d) => String("٠١٢٣٤٥٦٧٨٩".indexOf(d))).replace(",", ".")
                  );
                  if (n > 30 && n < 90) setDiameterMm(Math.round((n / Math.PI) * 10) / 10);
                }}
                className="rounded-xl border border-napd-ink/20 px-5 text-[14px]"
              >
                {T.use}
              </button>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              setCardPx(cal ? Math.round(cal.pxPerMm * CARD_W_MM) : 320);
              setStep(1);
            }}
            className="mt-8 text-[13px] text-napd-muted underline underline-offset-4"
          >
            {T.recalibrate}
          </button>
        </div>
      )}
    </div>
  ) : null;

  return (
    <>
      <button
        type="button"
        onClick={start}
        className={`text-[13px] text-napd-ink underline decoration-napd-ink/30 underline-offset-4 hover:decoration-napd-ink ${className}`}
      >
        {T.open}
      </button>
      {modal && typeof document !== "undefined" ? createPortal(modal, document.body) : null}
    </>
  );
}
