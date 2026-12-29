// Timed sale for napd.ps: every piece's discount goes up by `extra` points
// (15% → 25%, no discount → 10%), then each piece returns to its own
// discount by itself. Palestine time (UTC+2 in winter).
// Past runs: launch sale 10 Dec 20:00 → 12 Dec 20:00 (+10); year-end offer
// 29 Dec 11:30 → 1 Jan 00:00 (+15), started on the owner's go.
export const LAUNCH_SALE = {
  start: Date.parse("2026-12-29T11:30:00+02:00"),
  end: Date.parse("2027-01-01T00:00:00+02:00"),
  extra: 15, // percentage points of the original price
  name: { ar: "عرض نهاية السنة", en: "YEAR-END OFFER" },
  tagline: {
    ar: "خصومات أكبر على جميع القطع حتى نهاية السنة فقط",
    en: "Bigger discounts on every piece, until the year ends",
  },
};
