"use client";

import { useSyncExternalStore } from "react";

import { LAUNCH_SALE } from "./saleConfig";
export { LAUNCH_SALE };

// `?launch=preview` shows the sale before it starts (for checking the look);
// the flag lasts for the browser tab only.
function previewOn() {
  if (typeof window === "undefined") return false;
  try {
    const q = new URLSearchParams(window.location.search).get("launch");
    if (q === "preview") sessionStorage.setItem("napd-launch-preview", "1");
    if (q === "off") sessionStorage.removeItem("napd-launch-preview");
    return sessionStorage.getItem("napd-launch-preview") === "1";
  } catch {
    return false;
  }
}

export function launchSaleActive(now = Date.now()) {
  if (now >= LAUNCH_SALE.end) return false;
  return now >= LAUNCH_SALE.start || previewOn();
}

/**
 * Price during the launch sale: the current price minus another LAUNCH_SALE.extra % of the
 * original price, rounded to a whole shekel.
 */
export function launchPrice(current: number, original: number | undefined, active: boolean) {
  const c = Number(current || 0);
  if (!active) return c;
  const o = Number(original || c);
  return Math.max(0, Math.round(c - (o * LAUNCH_SALE.extra) / 100));
}

// One shared one-second clock for every countdown on the page.
let tick = 0;
const listeners = new Set<() => void>();
let timer: ReturnType<typeof setInterval> | null = null;
function subscribe(fn: () => void) {
  listeners.add(fn);
  if (!timer) {
    timer = setInterval(() => {
      tick = Math.floor(Date.now() / 1000);
      listeners.forEach((l) => l());
    }, 1000);
  }
  return () => {
    listeners.delete(fn);
    if (!listeners.size && timer) {
      clearInterval(timer);
      timer = null;
    }
  };
}
const getSnapshot = () => tick || (tick = Math.floor(Date.now() / 1000));
const getServerSnapshot = () => 0;

/** { active, msLeft } updated every second; inactive during server render. */
export function useLaunchSale() {
  const sec = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  if (!sec) return { active: false, msLeft: 0 };
  const now = sec * 1000;
  const active = launchSaleActive(now);
  // in preview before the start, count down the real 48 hours from the start
  const msLeft = active ? LAUNCH_SALE.end - Math.max(now, LAUNCH_SALE.start) : 0;
  return { active, msLeft };
}

export function splitTime(ms: number) {
  const s = Math.max(0, Math.floor(ms / 1000));
  return {
    h: Math.floor(s / 3600),
    m: Math.floor((s % 3600) / 60),
    s: s % 60,
  };
}

export const pad2 = (n: number) => String(n).padStart(2, "0");
