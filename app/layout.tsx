import { LaunchSaleBar } from "./components/LaunchSale";
import type { Metadata } from "next";
import { Cinzel, DM_Sans, Montserrat, Instrument_Sans, Tajawal, Ms_Madi, Playfair_Display } from "next/font/google";
import localFont from "next/font/local";
import "./globals.css";
import "./editorial.css";
import "./reference.css";
import "./light.css";
import Header from "./components/ReferenceHeader";
import Footer from "./components/EditorialFooter";
import { CartProvider } from "./context/CartContext";
import { LangProvider } from "./context/LangContext";
import { OccasionProvider } from "./context/OccasionContext";
import { supabase } from "@/lib/supabase";
import { OCCASION_COLUMNS, builtInOccasion, isLight, pickOccasion, todayInPalestine, type Occasion } from "@/lib/occasion";
import { cookies, headers } from "next/headers";
import { detectLang, LANG_COOKIE } from "@/lib/i18n";

const instrument = Instrument_Sans({ variable: "--font-instrument", subsets: ["latin"], display: "swap", weight: "400" });

// A solid geometric sans for every Latin line (body, labels, buttons).
const montserrat = Montserrat({
  variable: "--font-montserrat",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
});

// Engraved classical capitals for the house name, titles and numerals.
const cinzel = Cinzel({
  variable: "--font-cinzel",
  subsets: ["latin"],
  weight: ["500", "600", "700"],
});

const dmSans = DM_Sans({
  variable: "--font-dm-sans",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
});

// Self-hosted display serif for headings (SIL Open Font License).
const cormorant = localFont({
  variable: "--font-cormorant",
  display: "swap",
  src: [
    { path: "./fonts/CormorantGaramond-Variable.ttf", weight: "300 700", style: "normal" },
    { path: "./fonts/CormorantGaramond-Italic-Variable.ttf", weight: "300 700", style: "italic" },
  ],
});

// Fashion-house display serif and a script for single flourish words.
const bodoni = localFont({
  variable: "--font-bodoni",
  display: "swap",
  src: [
    { path: "./fonts/BodoniModa.woff", weight: "400 900", style: "normal" },
    { path: "./fonts/BodoniModa-Italic.woff", weight: "400 900", style: "italic" },
  ],
});

const pinyon = localFont({
  variable: "--font-script",
  display: "swap",
  src: [{ path: "./fonts/PinyonScript-Regular.woff", weight: "400", style: "normal" }],
});

// Arabic faces: only downloaded when Arabic text is on the page.
const arDisplay = localFont({
  variable: "--font-ar-display",
  display: "swap",
  preload: false,
  src: [{ path: "./fonts/ar-Amiri-Regular.woff", weight: "400", style: "normal" }],
});

const arScript = localFont({
  variable: "--font-ar-script",
  display: "swap",
  preload: false,
  src: [{ path: "./fonts/ar-ArefRuqaa-Bold.woff", weight: "700", style: "normal" }],
});

// Arabic text face for the whole site (the owner's pick, 2026-12-07).
const arSans = Tajawal({
  variable: "--font-ar-sans",
  subsets: ["arabic", "latin"],
  weight: ["300", "400", "500", "700", "800"],
  display: "swap",
  preload: false,
});

// Christmas accents: signature script and a high-contrast serif for caps.
const xmasScript = Ms_Madi({ variable: "--font-xmas-script", subsets: ["latin"], weight: "400", display: "swap", preload: false });
const xmasSerif = Playfair_Display({ variable: "--font-xmas-serif", subsets: ["latin"], weight: ["500", "700"], display: "swap", preload: false });

export const metadata: Metadata = {
  title: "NAPD Jewels",
  description: "Luxury Silver Jewelry Store",
};

/** The occasion whose storefront window includes today, if any. Never blocks the page. */
async function currentOccasion(): Promise<Occasion | null> {
  const today = todayInPalestine();
  try {
    const { data, error } = await supabase
      .from("occasions")
      .select(OCCASION_COLUMNS)
      .eq("site_enabled", true)
      .lte("site_from", today)
      .gte("site_to", today);
    if (error || !data) return builtInOccasion(today);
    // the CRM's occasions win; Christmas still shows in December without a row
    return pickOccasion(data as Occasion[], today) ?? builtInOccasion(today);
  } catch {
    return builtInOccasion(today);
  }
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  // a saved choice wins; otherwise follow the visitor's phone/browser language
  const cookieStore = await cookies();
  const headerList = await headers();
  const occasion = await currentOccasion();
  const lang = detectLang(
    cookieStore.get(LANG_COOKIE)?.value,
    headerList.get("accept-language")
  );

  return (
    <html lang={lang} dir={lang === "ar" ? "rtl" : "ltr"} data-occasion={occasion?.theme} data-look={isLight(occasion) ? "light" : undefined}>
      <body
        className={`${instrument.variable} ${montserrat.variable} ${cinzel.variable} ${dmSans.variable} ${cormorant.variable} ${bodoni.variable} ${pinyon.variable} ${arDisplay.variable} ${arScript.variable} ${arSans.variable} ${xmasScript.variable} ${xmasSerif.variable} antialiased bg-white min-h-screen flex flex-col`}
      >
        <LangProvider initial={lang}>
          <OccasionProvider initial={occasion}>
            <CartProvider>
              <LaunchSaleBar />
              <Header />
              <main className="flex-1">{children}</main>
              <Footer />
            </CartProvider>
          </OccasionProvider>
        </LangProvider>
      </body>
    </html>
  );
}
