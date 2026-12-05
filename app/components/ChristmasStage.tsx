"use client";

import { useEffect, useRef } from "react";

/**
 * The Christmas hero scene: a brilliant-cut stone turning in 3D, with glossy
 * baubles, stars and snow drifting down and rising up around it. It leans
 * toward the pointer or finger, things drift away from it, and a tap throws
 * sparks. Drawn on a 2D canvas (no 3D library), paused off screen, and still
 * for visitors who ask for reduced motion.
 */

type V3 = [number, number, number];
type Kind = "bauble" | "star" | "flake" | "gem";
type Bit = {
  kind: Kind;
  x: number; y: number; z: number;
  vx: number; vy: number;
  size: number;
  rot: number; spin: number;
  color: string;
  dir: 1 | -1;
};
type Spark = { x: number; y: number; vx: number; vy: number; life: number; color: string };

const RED = "#c8102e";
const WHITE = "#f7f4f1";
const BLACK = "#141010";

/** A round brilliant: table, crown and pavilion, as flat faces. */
function brilliant(): { faces: V3[][] } {
  const n = 16;
  const ring = (r: number, y: number, k: number, off = 0): V3[] =>
    Array.from({ length: k }, (_, i) => {
      const a = (i / k) * Math.PI * 2 + off;
      return [Math.cos(a) * r, y, Math.sin(a) * r];
    });
  const table = ring(0.56, -0.42, 8, Math.PI / 8);
  const girdleTop = ring(1, -0.08, n);
  const girdleBot = ring(1, 0.0, n);
  const culet: V3 = [0, 1.05, 0];
  const faces: V3[][] = [table.slice().reverse()];
  for (let i = 0; i < n; i++) {
    const t = table[Math.floor(i / 2) % 8];
    const t2 = table[(Math.floor(i / 2) + (i % 2)) % 8];
    faces.push([t, girdleTop[i], girdleTop[(i + 1) % n]]);
    if (i % 2) faces.push([t, girdleTop[(i + 1) % n], t2]);
    faces.push([girdleTop[i], girdleBot[i], girdleBot[(i + 1) % n], girdleTop[(i + 1) % n]]);
    faces.push([girdleBot[(i + 1) % n], girdleBot[i], culet]);
  }
  return { faces };
}

const GEM = brilliant();

function rotY([x, y, z]: V3, a: number): V3 {
  const c = Math.cos(a), s = Math.sin(a);
  return [x * c + z * s, y, -x * s + z * c];
}
function rotX([x, y, z]: V3, a: number): V3 {
  const c = Math.cos(a), s = Math.sin(a);
  return [x, y * c - z * s, y * s + z * c];
}
function sub(a: V3, b: V3): V3 { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; }
function cross(a: V3, b: V3): V3 { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
function norm(a: V3): V3 { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }

function makeBit(w: number, h: number, anywhere: boolean): Bit {
  const roll = Math.random();
  const kind: Kind = roll < 0.3 ? "bauble" : roll < 0.52 ? "star" : roll < 0.62 ? "gem" : "flake";
  const dir: 1 | -1 = Math.random() < 0.7 ? 1 : -1; // most fall, some rise
  const z = 0.35 + Math.random() * 0.65;
  const colors = kind === "bauble" ? [RED, RED, WHITE, BLACK] : kind === "star" ? [RED, WHITE, WHITE] : [WHITE];
  return {
    kind,
    x: Math.random() * w,
    y: anywhere ? Math.random() * h : dir === 1 ? -40 : h + 40,
    z,
    vx: 0,
    vy: 0,
    size: (kind === "bauble" ? 16 : kind === "star" ? 13 : kind === "gem" ? 11 : 6) * (0.6 + Math.random() * 0.8),
    rot: Math.random() * Math.PI * 2,
    spin: (Math.random() - 0.5) * 0.03,
    color: colors[Math.floor(Math.random() * colors.length)],
    dir,
  };
}

function drawBauble(c: CanvasRenderingContext2D, x: number, y: number, r: number, color: string, alpha: number) {
  c.globalAlpha = alpha;
  const g = c.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.1, x, y, r);
  if (color === WHITE) { g.addColorStop(0, "#ffffff"); g.addColorStop(0.6, "#e6e1dd"); g.addColorStop(1, "#9c9692"); }
  else if (color === BLACK) { g.addColorStop(0, "#6a6464"); g.addColorStop(0.5, "#221c1c"); g.addColorStop(1, "#070505"); }
  else { g.addColorStop(0, "#ff6b78"); g.addColorStop(0.45, RED); g.addColorStop(1, "#4d0410"); }
  c.fillStyle = g;
  c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fill();
  // silver cap and a fine band
  c.fillStyle = "#cfcfcf";
  c.fillRect(x - r * 0.22, y - r * 1.12, r * 0.44, r * 0.2);
  c.strokeStyle = color === WHITE ? "rgba(200,16,46,.7)" : "rgba(255,255,255,.55)";
  c.lineWidth = Math.max(0.6, r * 0.06);
  c.beginPath(); c.ellipse(x, y, r * 0.98, r * 0.22, 0, 0, Math.PI * 2); c.stroke();
  c.fillStyle = "rgba(255,255,255,.75)";
  c.beginPath(); c.ellipse(x - r * 0.38, y - r * 0.42, r * 0.16, r * 0.26, -0.6, 0, Math.PI * 2); c.fill();
}

function drawStar(c: CanvasRenderingContext2D, x: number, y: number, r: number, rot: number, color: string, alpha: number) {
  // a five-point star flipping around its vertical axis reads as 3D
  const flip = Math.cos(rot);
  c.globalAlpha = alpha * (0.55 + 0.45 * Math.abs(flip));
  c.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const rr = i % 2 ? r * 0.45 : r;
    const px = x + Math.cos(a) * rr * flip;
    const py = y + Math.sin(a) * rr;
    if (i) c.lineTo(px, py); else c.moveTo(px, py);
  }
  c.closePath();
  const g = c.createLinearGradient(x - r, y - r, x + r, y + r);
  if (color === RED) { g.addColorStop(0, "#ff5a68"); g.addColorStop(1, "#7a0717"); }
  else { g.addColorStop(0, "#ffffff"); g.addColorStop(1, "#a9a4a0"); }
  c.fillStyle = g; c.fill();
}

function drawFlake(c: CanvasRenderingContext2D, x: number, y: number, r: number, rot: number, alpha: number) {
  c.globalAlpha = alpha;
  c.strokeStyle = WHITE; c.lineWidth = Math.max(0.7, r * 0.16); c.lineCap = "round";
  c.beginPath();
  for (let i = 0; i < 6; i++) {
    const a = rot + (i * Math.PI) / 3;
    c.moveTo(x, y); c.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r);
  }
  c.stroke();
}

function drawGem(
  c: CanvasRenderingContext2D, cx: number, cy: number, scale: number,
  ay: number, ax: number, alpha: number, glow: boolean,
) {
  const light = norm([-0.5, -0.8, -0.6]);
  const red = norm([0.8, 0.2, -0.5]);
  const faces = GEM.faces.map((f) => {
    const pts = f.map((p) => rotX(rotY(p, ay), ax));
    let n = norm(cross(sub(pts[1], pts[0]), sub(pts[2], pts[0])));
    const mid = pts.reduce<V3>((m, p) => [m[0] + p[0] / pts.length, m[1] + p[1] / pts.length, m[2] + p[2] / pts.length], [0, 0, 0]);
    const out = sub(mid, rotX(rotY([0, 0.25, 0], ay), ax));
    if (n[0] * out[0] + n[1] * out[1] + n[2] * out[2] < 0) n = [-n[0], -n[1], -n[2]];
    return { pts, n, depth: mid[2] };
  }).filter((f) => f.n[2] < 0).sort((a, b) => b.depth - a.depth);
  c.globalAlpha = alpha;
  if (glow) {
    const g = c.createRadialGradient(cx, cy, scale * 0.2, cx, cy, scale * 2.2);
    g.addColorStop(0, "rgba(255,255,255,.18)"); g.addColorStop(0.5, "rgba(200,16,46,.10)"); g.addColorStop(1, "rgba(0,0,0,0)");
    c.fillStyle = g; c.beginPath(); c.arc(cx, cy, scale * 2.2, 0, Math.PI * 2); c.fill();
  }
  for (const f of faces) {
    const l = Math.max(0, f.n[0] * light[0] + f.n[1] * light[1] + f.n[2] * light[2]);
    const r = Math.max(0, f.n[0] * red[0] + f.n[1] * red[1] + f.n[2] * red[2]);
    const base = 70 + l * 185 + ((f.depth * 97) % 1 > 0.8 ? 30 : 0);
    const R = Math.min(255, base + r * 90), G = Math.min(255, base - r * 40), B = Math.min(255, base - r * 30 + 10);
    c.fillStyle = `rgb(${R | 0},${Math.max(0, G) | 0},${Math.max(0, B) | 0})`;
    c.strokeStyle = "rgba(255,255,255,.35)";
    c.lineWidth = Math.max(0.4, scale * 0.006);
    c.beginPath();
    f.pts.forEach((p, i) => {
      const k = 6 / (6 + p[2]);
      const x = cx + p[0] * scale * k, y = cy + p[1] * scale * k;
      if (i) c.lineTo(x, y); else c.moveTo(x, y);
    });
    c.closePath(); c.fill(); c.stroke();
  }
}

/** A red gift-box podium in 3D: x/z footprint, height, turned by `ay`. */
function drawBox(
  c: CanvasRenderingContext2D, cx: number, base: number, scale: number,
  wdt: number, hgt: number, dep: number, ay: number, ax: number,
) {
  const hw = wdt / 2, hd = dep / 2;
  const P: V3[] = [
    [-hw, 0, -hd], [hw, 0, -hd], [hw, 0, hd], [-hw, 0, hd],
    [-hw, -hgt, -hd], [hw, -hgt, -hd], [hw, -hgt, hd], [-hw, -hgt, hd],
  ].map((p) => rotX(rotY(p as V3, ay), ax));
  const faces = [[4, 5, 6, 7], [0, 1, 5, 4], [1, 2, 6, 5], [2, 3, 7, 6], [3, 0, 4, 7]];
  const light = norm([-0.4, -0.9, -0.5]);
  const proj = (p: V3) => { const k = 6 / (6 + p[2]); return [cx + p[0] * scale * k, base + p[1] * scale * k]; };
  const centre = rotX(rotY([0, -hgt / 2, 0], ay), ax);
  const list = faces.map((f) => {
    const pts = f.map((i) => P[i]);
    let n = norm(cross(sub(pts[1], pts[0]), sub(pts[2], pts[0])));
    const mid = pts.reduce<V3>((m, p) => [m[0] + p[0] / 4, m[1] + p[1] / 4, m[2] + p[2] / 4], [0, 0, 0]);
    const out = sub(mid, centre);
    if (n[0] * out[0] + n[1] * out[1] + n[2] * out[2] < 0) n = [-n[0], -n[1], -n[2]];
    return { pts, n, depth: mid[2] };
  }).filter((f) => f.n[2] < 0).sort((a, b) => b.depth - a.depth);
  c.globalAlpha = 1;
  for (const f of list) {
    const l = Math.max(0, f.n[0] * light[0] + f.n[1] * light[1] + f.n[2] * light[2]);
    const xy = f.pts.map(proj);
    const g = c.createLinearGradient(xy[0][0], xy[0][1], xy[2][0], xy[2][1]);
    const r = 70 + l * 150;
    g.addColorStop(0, `rgb(${Math.min(255, r + 30) | 0},${(8 + l * 22) | 0},${(18 + l * 24) | 0})`);
    g.addColorStop(1, `rgb(${(r * 0.72) | 0},${(4 + l * 10) | 0},${(10 + l * 12) | 0})`);
    c.fillStyle = g;
    c.beginPath(); xy.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); c.fill();
    c.strokeStyle = "rgba(255,190,190,.18)"; c.lineWidth = 1; c.stroke();
  }
  return proj(rotX(rotY([0, -hgt, 0], ay), ax));
}

export default function ChristmasStage({ className = "" }: { className?: string }) {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const el = canvas.current;
    if (!el) return;
    const ctx = el.getContext("2d");
    if (!ctx) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let w = 0, h = 0, dpr = 1, raf = 0, visible = true, t = 0;
    const pointer = { x: 0.5, y: 0.5, active: false, px: -999, py: -999 };
    const lean = { x: 0, y: 0 };
    let bits: Bit[] = [];
    const sparks: Spark[] = [];

    function resize() {
      const r = el!.getBoundingClientRect();
      dpr = Math.min(2, window.devicePixelRatio || 1);
      w = r.width; h = r.height;
      el!.width = Math.round(w * dpr); el!.height = Math.round(h * dpr);
      const count = Math.round(Math.min(70, Math.max(28, (w * h) / 9000)));
      bits = Array.from({ length: count }, () => makeBit(w, h, true));
    }

    function burst(x: number, y: number) {
      for (let i = 0; i < 26; i++) {
        const a = Math.random() * Math.PI * 2, s = 1.5 + Math.random() * 4;
        sparks.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 1, life: 1, color: i % 3 ? WHITE : RED });
      }
    }

    function frame() {
      t += still ? 0 : 1;
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx!.clearRect(0, 0, w, h);
      lean.x += ((pointer.x - 0.5) - lean.x) * 0.06;
      lean.y += ((pointer.y - 0.5) - lean.y) * 0.06;

      const back = bits.filter((b) => b.z < 0.7);
      const front = bits.filter((b) => b.z >= 0.7);
      const drawBits = (list: Bit[]) => {
        for (const b of list) {
          if (!still) {
            b.y += b.dir * (0.25 + b.z * 0.9);
            b.x += Math.sin((t + b.size * 40) * 0.01) * 0.25 * b.z;
            b.rot += b.spin + (b.kind === "star" ? 0.012 : 0);
            // things move away from the pointer or finger
            if (pointer.active) {
              const dx = b.x - pointer.px, dy = b.y - pointer.py, d = Math.hypot(dx, dy);
              if (d < 130 && d > 0.1) { const f = (1 - d / 130) * 2.4 * b.z; b.vx += (dx / d) * f; b.vy += (dy / d) * f; }
            }
            b.x += b.vx; b.y += b.vy; b.vx *= 0.92; b.vy *= 0.92;
            if (b.y > h + 50 || b.y < -50 || b.x < -60 || b.x > w + 60) Object.assign(b, makeBit(w, h, false));
          }
          const px = b.x - lean.x * 60 * b.z, py = b.y - lean.y * 40 * b.z;
          const s = b.size * (0.5 + b.z * 0.8);
          const a = 0.35 + b.z * 0.65;
          if (b.kind === "bauble") drawBauble(ctx!, px, py, s, b.color, a);
          else if (b.kind === "star") drawStar(ctx!, px, py, s, b.rot, b.color, a);
          else if (b.kind === "gem") drawGem(ctx!, px, py, s, b.rot * 3, 0.5, a, false);
          else drawFlake(ctx!, px, py, s, b.rot, a * 0.8);
        }
      };
      drawBits(back);
      // two gift-box podiums and the centre stone, all leaning toward the pointer
      const small = w < 640;
      const scale = Math.min(w, h) * (small ? 0.24 : 0.2);
      const cx = w * (small ? 0.5 : 0.7) - lean.x * 30;
      const floor = h * (small ? 0.47 : 0.84);
      const turn = -0.6 + lean.x * 0.5, tilt = 0.3 + lean.y * 0.2;
      drawBox(ctx!, cx + scale * 1.05, floor + scale * 0.12, scale, 1.1, 0.7, 1.0, turn, tilt);
      const top = drawBox(ctx!, cx - scale * 0.2, floor, scale, 1.3, 1.3, 1.2, turn, tilt);
      const bob = Math.sin(t * 0.02) * 6;
      const gy = top[1] - scale * 1.45 + bob - lean.y * 20;
      // soft light pool on the box top
      const pool = ctx!.createRadialGradient(top[0], top[1], 0, top[0], top[1], scale * 1.1);
      pool.addColorStop(0, "rgba(255,255,255,.22)"); pool.addColorStop(1, "rgba(255,255,255,0)");
      ctx!.globalAlpha = 1; ctx!.fillStyle = pool;
      ctx!.beginPath(); ctx!.ellipse(top[0], top[1], scale * 1.1, scale * 0.3, 0, 0, Math.PI * 2); ctx!.fill();
      drawGem(ctx!, top[0], gy, scale * 0.95, t * 0.006 + lean.x * 1.2, 0.45 + lean.y * 0.6, 1, true);
      drawBits(front);
      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i];
        s.x += s.vx; s.y += s.vy; s.vy += 0.08; s.life -= 0.022;
        if (s.life <= 0) { sparks.splice(i, 1); continue; }
        drawStar(ctx!, s.x, s.y, 3 + s.life * 3, t * 0.2, s.color, s.life);
      }
      ctx!.globalAlpha = 1;
      if (!still && visible) raf = requestAnimationFrame(frame);
    }

    function move(e: PointerEvent) {
      const r = el!.getBoundingClientRect();
      pointer.px = e.clientX - r.left; pointer.py = e.clientY - r.top;
      pointer.x = pointer.px / r.width; pointer.y = pointer.py / r.height;
      pointer.active = true;
    }
    function leave() { pointer.active = false; pointer.x = 0.5; pointer.y = 0.5; }
    function down(e: PointerEvent) { move(e); const r = el!.getBoundingClientRect(); burst(e.clientX - r.left, e.clientY - r.top); }

    const io = new IntersectionObserver(([entry]) => {
      const was = visible;
      visible = entry.isIntersecting;
      if (visible && !was && !still) raf = requestAnimationFrame(frame);
    });
    io.observe(el);
    const ro = new ResizeObserver(() => { resize(); if (still) frame(); });
    ro.observe(el);
    resize();
    const host = el.parentElement ?? el;
    host.addEventListener("pointermove", move);
    host.addEventListener("pointerdown", down);
    host.addEventListener("pointerleave", leave);
    raf = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(raf); io.disconnect(); ro.disconnect();
      host.removeEventListener("pointermove", move);
      host.removeEventListener("pointerdown", down);
      host.removeEventListener("pointerleave", leave);
    };
  }, []);

  return <canvas ref={canvas} className={className} aria-hidden="true" />;
}
