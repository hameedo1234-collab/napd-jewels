"use client";

import Link from "next/link";
import { useLang } from "../context/LangContext";
import ChristmasDoodles from "./ChristmasDoodles";
import { pad2, splitTime, useLaunchSale } from "@/lib/launchSale";

function Clock({ msLeft, className = "" }: { msLeft: number; className?: string }) {
  const { h, m, s } = splitTime(msLeft);
  return (
    <bdi dir="ltr" className={`ls-clock tabular-nums ${className}`}>
      {pad2(h)}:{pad2(m)}:{pad2(s)}
    </bdi>
  );
}

/** Slim bar across the top of every page while the launch sale runs. */
export function LaunchSaleBar() {
  const { active, msLeft } = useLaunchSale();
  const { lang } = useLang();
  if (!active) return null;
  const ar = lang === "ar";
  return (
    <Link href="/rings" className="ls-bar" lang={lang} dir={ar ? "rtl" : "ltr"}>
      <span className="ls-bar-tag">{ar ? "عرض الافتتاح" : "LAUNCH OFFER"}</span>
      <span className="ls-bar-text">
        {ar ? "خصومات أكبر على جميع القطع لمدة 48 ساعة فقط" : "Bigger discounts on every piece, 48 hours only"}
      </span>
      <span className="ls-bar-sep" aria-hidden="true" />
      <span className="ls-bar-left">
        {ar ? "ينتهي خلال" : "Ends in"} <Clock msLeft={msLeft} />
      </span>
    </Link>
  );
}

/** Small timer under a product's price on listing cards. */
export function LaunchSaleChip() {
  const { active, msLeft } = useLaunchSale();
  const { lang } = useLang();
  if (!active) return null;
  return (
    <span className="ls-chip" lang={lang}>
      <span>{lang === "ar" ? "ينتهي العرض" : "Offer ends"}</span>
      <Clock msLeft={msLeft} />
    </span>
  );
}

/** Countdown block on the product page. */
export function LaunchSalePanel() {
  const { active, msLeft } = useLaunchSale();
  const { lang } = useLang();
  if (!active) return null;
  const ar = lang === "ar";
  const { h, m, s } = splitTime(msLeft);
  const units = ar ? ["ساعة", "دقيقة", "ثانية"] : ["HRS", "MIN", "SEC"];
  return (
    <div className="ls-panel" lang={lang} dir={ar ? "rtl" : "ltr"}>
      <p className="ls-panel-title">
        {ar ? "عرض الافتتاح: الخصم الإضافي مُطبَّق على السعر" : "Launch offer: the extra discount is already applied"}
      </p>
      <p className="ls-panel-sub">
        {ar ? "يعود السعر إلى قيمته الأصلية بعد" : "The price returns to normal in"}
      </p>
      <div className="ls-panel-clock" dir="ltr">
        {[h, m, s].map((v, i) => (
          <span key={i} className="ls-unit">
            <b className="tabular-nums">{pad2(v)}</b>
            <small>{units[i]}</small>
          </span>
        ))}
      </div>
    </div>
  );
}

/** Festive band at the top of checkout: Christmas always in December,
 *  plus the launch countdown while the sale runs. */
export function CheckoutFestive({ saved }: { saved: number }) {
  const { active, msLeft } = useLaunchSale();
  const { lang } = useLang();
  const ar = lang === "ar";
  const december = new Date().getMonth() === 11;
  if (!active && !december) return null;
  return (
    <div className="ls-checkout lg:col-span-2" lang={lang} dir={ar ? "rtl" : "ltr"}>
      <ChristmasDoodles className="ls-checkout-doodles" id="ls-checkout-doodles" />
      <p className="ls-checkout-script" lang="en" dir="ltr">Merry Christmas</p>
      <p className="ls-checkout-line">
        {ar
          ? "تصل كل هدية في علبة نبض الفاخرة، جاهزة للإهداء."
          : "Every gift arrives in the NAPD box, ready to give."}
      </p>
      {active && (
        <p className="ls-checkout-sale">
          {ar ? "خصومات الافتتاح مُطبَّقة على طلبك" : "Launch discounts are applied to your order"}
          {saved > 0 && (
            <>
              {" · "}
              {ar ? "وفّرت" : "You save"} <bdi dir="ltr">₪{saved}</bdi>
            </>
          )}
          {" · "}
          {ar ? "ينتهي خلال" : "Ends in"} <Clock msLeft={msLeft} />
        </p>
      )}
    </div>
  );
}
