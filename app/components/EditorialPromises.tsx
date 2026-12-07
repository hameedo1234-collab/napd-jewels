"use client";

import { Gem, ShieldCheck, MessageCircle } from "lucide-react";
import { useLang } from "../context/LangContext";

export default function EditorialPromises() {
  const { lang } = useLang();
  const ar = lang === "ar";
  return (
    <section className="editorial-promises" aria-label={ar ? "وعد نبض" : "The NAPD promise"}>
      <div className="editorial-promises-inner">
        <div className="editorial-promise"><Gem size={25} strokeWidth={1.1} aria-hidden="true" /><h3>{ar ? "فضة إسترلينية 925" : "Sterling. Always."}</h3><p>{ar ? "فضة 925 وموزنايت. تفاصيل صغيرة تصنع الفرق." : "Sterling silver 925 and moissanite. The difference is in the details."}</p></div>
        <div className="editorial-promise"><ShieldCheck size={25} strokeWidth={1.1} aria-hidden="true" /><h3>{ar ? "اختر بثقة" : "Chosen with confidence."}</h3><p>{ar ? "تأتي كل قطعة بضمان وفق سياسة نبض. اسألنا عن تفاصيل العناية والضمان." : "Your pieces are covered under the NAPD warranty policy. Ask us about care and coverage."}</p></div>
        <div className="editorial-promise"><MessageCircle size={25} strokeWidth={1.1} aria-hidden="true" /><h3>{ar ? "نساعدك في الاختيار" : "A personal touch."}</h3><p>{ar ? <>لك أو لمن تحب، أخبرنا بما تبحث عنه.<br /><a href="https://wa.me/972593255260" target="_blank" rel="noopener noreferrer" className="underline underline-offset-4">تواصلي معنا على واتساب</a></> : <>For yourself or someone special, we are here to help.<br /><a href="https://wa.me/972593255260" target="_blank" rel="noopener noreferrer" className="underline underline-offset-4">Talk to us on WhatsApp</a></>}</p></div>
      </div>
    </section>
  );
}
