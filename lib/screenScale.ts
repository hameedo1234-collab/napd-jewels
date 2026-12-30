// How many CSS pixels make one real millimetre on this screen.
// Browsers don't expose the physical screen size, so we look the device up:
// iPhones are identified by screen size in points + pixel ratio, which maps
// to Apple's published pixel density. Everything else gets a typical value
// and is flagged as an estimate.

export type ScreenScale = { pxPerMm: number; exact: boolean };

const MM_PER_IN = 25.4;

/** css px per mm from physical ppi, device pixel ratio and any panel downsampling. */
const fromPpi = (ppi: number, dpr: number, downsample = 1) => (ppi * downsample) / dpr / MM_PER_IN;

// key: "<short side>x<long side>@<dpr>" in CSS points
const IPHONES: Record<string, { ppi: number; down?: number } | "ambiguous"> = {
  "320x568@2": { ppi: 326 }, // SE (1st gen)
  "375x667@2": { ppi: 326 }, // 6/7/8, SE 2nd & 3rd gen
  "414x736@3": { ppi: 401, down: 1242 / 1080 }, // 6+/7+/8+ (rendered 1242, panel 1080)
  "414x896@2": { ppi: 326 }, // XR, 11
  "414x896@3": { ppi: 458 }, // XS Max, 11 Pro Max
  "375x812@3": "ambiguous", // X/XS/11 Pro (458) and 12/13 mini (476, downsampled) share this
  "390x844@3": { ppi: 460 }, // 12, 12 Pro, 13, 13 Pro, 14, 16e
  "428x926@3": { ppi: 458 }, // 12/13 Pro Max, 14 Plus
  "393x852@3": { ppi: 460 }, // 14 Pro, 15, 15 Pro, 16
  "430x932@3": { ppi: 460 }, // 14 Pro Max, 15 Plus, 15 Pro Max, 16 Plus
  "402x874@3": { ppi: 460 }, // 16 Pro, 17, 17 Pro
  "440x956@3": { ppi: 460 }, // 16 Pro Max, 17 Pro Max
  "420x912@3": { ppi: 460 }, // iPhone Air
};

// Typical values when the device can't be identified (CSS px per mm).
const TYPICAL_PHONE = 6.0; // most phones land between 5.6 and 6.4
const TYPICAL_IPAD = 5.2; // 264 ppi @2
const TYPICAL_DESKTOP = 3.78; // CSS reference pixel (96 per inch)

export function screenScale(): ScreenScale {
  if (typeof window === "undefined") return { pxPerMm: TYPICAL_PHONE, exact: false };
  const ua = navigator.userAgent;
  const dpr = Math.round((window.devicePixelRatio || 1) * 100) / 100;
  const w = Math.min(window.screen.width, window.screen.height);
  const h = Math.max(window.screen.width, window.screen.height);

  if (/iPhone/.test(ua)) {
    const hit = IPHONES[`${w}x${h}@${dpr}`];
    if (hit && hit !== "ambiguous") return { pxPerMm: fromPpi(hit.ppi, dpr, hit.down), exact: true };
    // unknown model or Display Zoom: modern iPhones are ~460 ppi @3
    return { pxPerMm: dpr >= 3 ? fromPpi(460, 3) : fromPpi(326, 2), exact: false };
  }
  const iPad = /iPad/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
  if (iPad) return { pxPerMm: TYPICAL_IPAD, exact: false };
  const touch = navigator.maxTouchPoints > 0 && w < 600;
  return { pxPerMm: touch ? TYPICAL_PHONE : TYPICAL_DESKTOP, exact: false };
}
