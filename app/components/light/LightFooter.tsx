"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useLang } from "../../context/LangContext";
import Rise from "./Rise";

const WHATSAPP = "https://wa.me/972593255260";
/** Pages where the floating button would not cover a buy or pay button. */
const BROWSE = ["/", "/rings", "/chains", "/earrings", "/bracelets", "/moissanite", "/sets"];

export default function LightFooter() {
  const { lang, t } = useLang();
  const pathname = usePathname();
  const ar = lang === "ar";
  return (
    <footer className="lx-footer" lang={lang} dir={ar ? "rtl" : "ltr"}>
      <Rise><h2>{ar ? "هل تحتاج إلى مساعدة في الاختيار؟" : "Need a hand choosing?"}</h2>
        <a href={WHATSAPP} target="_blank" rel="noopener noreferrer" className="lx-button is-light"><span>{ar ? "تواصل معنا عبر واتساب" : "Talk to us on WhatsApp"}</span></a></Rise>
      <div className="lx-footer-cols">
        <nav aria-label={ar ? "الأقسام" : "Collections"}>
          <Link href="/rings">{t("cat.RINGS")}</Link><Link href="/chains">{t("cat.CHAINS")}</Link><Link href="/earrings">{t("cat.EARRINGS")}</Link><Link href="/bracelets">{t("cat.BRACELETS")}</Link><Link href="/moissanite">{t("cat.MOISSANITE")}</Link>
        </nav>
        <div><p>{ar ? <>رام الله، شارع الإرسال<br />سيتي مول، الطابق الأول</> : <>Al-Ersal Street, City Mall<br />First floor, Ramallah</>}</p><a href="tel:0593255260"><bdi dir="ltr">0593255260</bdi></a><a href="https://instagram.com/napd.ps" target="_blank" rel="noopener noreferrer"><bdi dir="ltr">@napd.ps</bdi></a></div>
      </div>
      <span className="lx-footer-mark" role="img" aria-label="NAPD Jewels" />
      <p className="lx-footer-end">{t("footer.rights")}</p>
      {BROWSE.includes(pathname) && <a href={WHATSAPP} target="_blank" rel="noopener noreferrer" className="lx-whatsapp" aria-label={ar ? "تواصل معنا عبر واتساب" : "Talk to us on WhatsApp"}>
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20l1.2-4A8.500 8.500 0 1 1 8.300 19z" /><path d="M9 8.500c0 4 2.500 6.500 6.500 6.500l.5-2-2.200-1-1 1c-1-.5-1.800-1.300-2.300-2.300l1-1L10.500 7.500z" /></svg>
      </a>}
    </footer>
  );
}
