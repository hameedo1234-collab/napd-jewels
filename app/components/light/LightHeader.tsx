"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { Heart, Search, ShoppingBag, X } from "lucide-react";
import { supabase } from "@/lib/supabase";
import { useLang } from "../../context/LangContext";
import OccasionRibbon from "../OccasionRibbon";
import type { OpenPanel } from "../ReferenceHeader";

const LINKS = [["/rings", "cat.RINGS"], ["/chains", "cat.CHAINS"], ["/earrings", "cat.EARRINGS"], ["/bracelets", "cat.BRACELETS"], ["/moissanite", "cat.MOISSANITE"]] as const;

/** Clear over the home photo, white elsewhere. Steps aside when scrolling down. */
export default function LightHeader({ open, saved, count, isOwner }: { open: OpenPanel; saved: number; count: number; isOwner: boolean }) {
  const pathname = usePathname();
  const router = useRouter();
  const { lang, setLang, t } = useLang();
  const ar = lang === "ar";
  const [solid, setSolid] = useState(false);
  const [away, setAway] = useState(false);
  const [signedIn, setSignedIn] = useState(false);
  const menu = useRef<HTMLDialogElement>(null);
  const home = pathname === "/";

  useEffect(() => {
    let last = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      setSolid(y > window.innerHeight * 0.82);
      if (Math.abs(y - last) > 6) {
        setAway(y > last && y > 160);
        last = y;
      }
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [pathname]);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSignedIn(!!data.session));
    const { data } = supabase.auth.onAuthStateChange((_event, session) => setSignedIn(!!session));
    return () => data.subscription.unsubscribe();
  }, []);

  // the curtain lifts first, then the dialog closes
  function closeMenu() {
    const el = menu.current;
    if (!el?.open || el.classList.contains("is-closing")) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return el.close();
    el.classList.add("is-closing");
    window.setTimeout(() => { el.classList.remove("is-closing"); el.close(); }, 420);
  }

  async function logout() {
    await supabase.auth.signOut();
    closeMenu();
    router.push("/");
  }

  return <>
    <OccasionRibbon />
    <header className={`lx-header ${home ? "is-home" : ""} ${solid || !home ? "is-solid" : ""} ${away ? "is-away" : ""}`} dir={ar ? "rtl" : "ltr"} lang={lang}>
      <div className="lx-header-side">
        <button type="button" className="lx-burger" aria-label={t("nav.menu")} aria-haspopup="dialog" onClick={() => menu.current?.showModal()}><span /><span /></button>
        <button type="button" aria-label={ar ? "البحث" : "Search"} onClick={(e) => open("search", e.currentTarget)}><Search strokeWidth={1.4} /></button>
      </div>
      <Link href="/" className="lx-mark" aria-label="NAPD Jewels" />
      <div className="lx-header-side is-end">
        <button type="button" aria-label={ar ? "المفضلة" : "Saved pieces"} onClick={(e) => open("saved", e.currentTarget)}><Heart strokeWidth={1.4} />{saved > 0 && <b>{saved}</b>}</button>
        <Link href="/cart" aria-label={t("nav.cart")}><ShoppingBag strokeWidth={1.4} />{count > 0 && <b key={count}>{count}</b>}</Link>
      </div>
    </header>
    <dialog ref={menu} className="lx-menu" dir={ar ? "rtl" : "ltr"} lang={lang} aria-label={t("nav.menu")} onCancel={(e) => { e.preventDefault(); closeMenu(); }}>
      <button type="button" className="lx-menu-close" onClick={closeMenu} aria-label={ar ? "إغلاق" : "Close"}><X strokeWidth={1.4} /></button>
      <nav>{LINKS.map(([href, key], i) => <Link key={href} href={href} onClick={closeMenu} aria-current={pathname === href ? "page" : undefined} style={{ "--i": i } as CSSProperties}><span>{t(key)}</span></Link>)}</nav>
      <div className="lx-menu-foot">
        {isOwner && <><Link href="/owner-dashboard" onClick={closeMenu}>{t("nav.dashboard")}</Link><Link href="/owner/orders" onClick={closeMenu}>{t("nav.orders")}</Link></>}
        {signedIn ? <button type="button" onClick={logout}>{t("nav.logout")}</button> : <Link href="/login" onClick={closeMenu}>{t("nav.login")}</Link>}
        <a href="https://wa.me/972593255260" target="_blank" rel="noopener noreferrer">{ar ? "واتساب" : "WhatsApp"}</a>
        <button type="button" lang={ar ? "en" : "ar"} onClick={() => { setLang(ar ? "en" : "ar"); closeMenu(); }}>{t("lang.switch")}</button>
      </div>
    </dialog>
  </>;
}
