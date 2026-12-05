"use client";

import { useEffect, useRef } from "react";

/**
 * The Christmas night scene behind the hero, drawn on one canvas:
 * a slowly turning tree made of hundreds of glowing bulbs (warm white and
 * red spirals), a star on top, string lights draped across the top edge,
 * soft falling snow and a red glow on the floor. The tree turns toward the
 * pointer or finger; a tap or click scatters sparkles.
 */
type Spark = { x: number; y: number; vx: number; vy: number; life: number };

const WARM = [255, 226, 170];
const WHITE = [255, 250, 240];
const RED = [255, 40, 60];
const GOLD = [255, 196, 90];

function glowSprite(rgb: number[], size: number) {
  const c = document.createElement("canvas");
  c.width = c.height = size;
  const g = c.getContext("2d")!;
  const r = size / 2;
  const grad = g.createRadialGradient(r, r, 0, r, r, r);
  const [R, G, B] = rgb;
  grad.addColorStop(0, `rgba(255,255,255,1)`);
  grad.addColorStop(0.12, `rgba(${R},${G},${B},0.95)`);
  grad.addColorStop(0.32, `rgba(${R},${G},${B},0.35)`);
  grad.addColorStop(1, `rgba(${R},${G},${B},0)`);
  g.fillStyle = grad;
  g.fillRect(0, 0, size, size);
  return c;
}

export default function ChristmasLights({ className = "", treeSide = "start", rtl = false }: { className?: string; treeSide?: "start" | "center"; rtl?: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const sprites = { warm: glowSprite(WARM, 64), white: glowSprite(WHITE, 64), red: glowSprite(RED, 64), gold: glowSprite(GOLD, 128) };

    // tree bulbs: two spirals + scattered glints inside the cone
    type Bulb = { t: number; a: number; s: keyof typeof sprites; ph: number; sp: number; k: number; inner?: number };
    const bulbs: Bulb[] = [];
    const turns = 7.5;
    const per = 230;
    for (let i = 0; i < per; i++) {
      const t = i / per;
      bulbs.push({ t, a: t * turns * Math.PI * 2, s: "warm", ph: Math.random() * 6.28, sp: 1 + Math.random() * 2.5, k: 1 });
      bulbs.push({ t, a: t * turns * Math.PI * 2 + Math.PI, s: i % 3 === 0 ? "white" : "red", ph: Math.random() * 6.28, sp: 1 + Math.random() * 2.5, k: 1 });
    }
    for (let i = 0; i < 140; i++) {
      const t = Math.pow(Math.random(), 0.7);
      bulbs.push({ t, a: Math.random() * 6.28, s: Math.random() < 0.5 ? "white" : Math.random() < 0.5 ? "red" : "warm", ph: Math.random() * 6.28, sp: 2 + Math.random() * 4, k: 0.55, inner: 0.35 + Math.random() * 0.6 });
    }

    const snow = Array.from({ length: 110 }, () => ({ x: Math.random(), y: Math.random(), r: 0.6 + Math.random() * 1.9, v: 0.012 + Math.random() * 0.03, d: Math.random() * 6.28 }));
    const sparks: Spark[] = [];

    let w = 0, h = 0, dpr = 1;
    const resize = () => {
      const r = canvas.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = r.width; h = r.height;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    let targetRot = 0, rot = 0, tilt = 0, targetTilt = 0;
    const onMove = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      targetRot = x * 1.6;
      targetTilt = y * 0.25;
    };
    const onDown = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect();
      const x = e.clientX - r.left, y = e.clientY - r.top;
      for (let i = 0; i < 26; i++) {
        const a = Math.random() * 6.28, s = 0.6 + Math.random() * 2.6;
        sparks.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 0.8, life: 1 });
      }
    };
    const host = canvas.parentElement ?? canvas;
    host.addEventListener("pointermove", onMove);
    host.addEventListener("pointerdown", onDown);

    const mobile = () => w < 760;

    const drawGarland = (time: number) => {
      const strands = mobile() ? [{ y0: 0, sag: 34, step: 30 }] : [{ y0: -4, sag: 46, step: 34 }, { y0: -10, sag: 78, step: 40 }];
      strands.forEach((st, si) => {
        const spans = mobile() ? 2 : 3;
        const span = w / spans;
        ctx.strokeStyle = "rgba(20,14,14,0.9)";
        ctx.lineWidth = 1.4;
        for (let s = 0; s < spans; s++) {
          const x0 = s * span, x1 = x0 + span;
          ctx.beginPath();
          for (let x = x0; x <= x1; x += 6) {
            const u = (x - x0) / span;
            const y = st.y0 + st.sag * 4 * u * (1 - u);
            if (x === x0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
          }
          ctx.stroke();
          let n = 0;
          for (let x = x0 + st.step / 2; x < x1; x += st.step, n++) {
            const u = (x - x0) / span;
            const y = st.y0 + st.sag * 4 * u * (1 - u) + 7;
            const kind = (n + si + s) % 3 === 0 ? "red" : (n + si) % 3 === 1 ? "warm" : "white";
            const tw = reduce ? 0.9 : 0.55 + 0.45 * Math.sin(time * (1.4 + (n % 5) * 0.35) + n * 1.7 + si);
            // bulb body
            ctx.globalCompositeOperation = "source-over";
            ctx.fillStyle = kind === "red" ? `rgba(255,70,80,${0.5 + tw * 0.5})` : `rgba(255,240,210,${0.55 + tw * 0.45})`;
            ctx.beginPath();
            ctx.ellipse(x, y, 2.6, 4.2, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.globalCompositeOperation = "lighter";
            const size = 34 * (0.7 + tw * 0.5);
            ctx.globalAlpha = 0.85 * tw;
            ctx.drawImage(sprites[kind as keyof typeof sprites], x - size / 2, y - size / 2, size, size);
            ctx.globalAlpha = 1;
          }
        }
      });
      ctx.globalCompositeOperation = "source-over";
    };

    const drawTree = (time: number) => {
      const m = mobile();
      const H = m ? 320 : h * 0.72;
      const R = H * 0.36;
      const cx = treeSide === "center" || m ? w / 2 : rtl ? w * 0.27 : w * 0.73;
      const top = m ? 84 : h * 0.15;
      // floor glow
      ctx.globalCompositeOperation = "lighter";
      ctx.save();
      ctx.translate(cx, top + H + 6);
      ctx.scale(1, 0.2);
      const fg = ctx.createRadialGradient(0, 0, 0, 0, 0, R * 1.7);
      fg.addColorStop(0, "rgba(210,24,46,0.42)");
      fg.addColorStop(0.5, "rgba(160,14,32,0.16)");
      fg.addColorStop(1, "rgba(160,14,32,0)");
      ctx.fillStyle = fg;
      ctx.fillRect(-R * 1.7, -R * 1.7, R * 3.4, R * 3.4);
      ctx.restore();

      const spin = reduce ? 0 : time * 0.22;
      const sorted = bulbs.map((b) => {
        const a = b.a + spin + rot;
        const rad = b.t * R * (b.inner ?? 1);
        const x = Math.cos(a) * rad;
        const z = Math.sin(a) * rad;
        const y = top + b.t * H + z * tilt;
        return { b, x: cx + x, y, z };
      }).sort((p, q) => p.z - q.z);

      for (const p of sorted) {
        const depth = R ? (p.z / R + 1) / 2 : 1; // 0 back .. 1 front
        const tw = reduce ? 0.85 : 0.5 + 0.5 * Math.sin(time * p.b.sp + p.b.ph);
        const size = (m ? 15 : 22) * (0.45 + depth * 0.75) * (0.75 + tw * 0.45) * p.b.k;
        ctx.globalAlpha = (0.25 + depth * 0.75) * (0.55 + tw * 0.45);
        ctx.drawImage(sprites[p.b.s], p.x - size / 2, p.y - size / 2, size, size);
      }
      ctx.globalAlpha = 1;

      // star
      const sx = cx, sy = top - (m ? 6 : 10);
      const pulse = reduce ? 1 : 0.85 + 0.15 * Math.sin(time * 2.2);
      const gs = (m ? 120 : 170) * pulse;
      ctx.drawImage(sprites.gold, sx - gs / 2, sy - gs / 2, gs, gs);
      ctx.globalCompositeOperation = "source-over";
      ctx.save();
      ctx.translate(sx, sy);
      ctx.rotate(reduce ? 0 : Math.sin(time * 0.6) * 0.08);
      const so = m ? 13 : 17, si = so * 0.42;
      ctx.beginPath();
      for (let i = 0; i < 10; i++) {
        const r = i % 2 ? si : so;
        const a = -Math.PI / 2 + (i * Math.PI) / 5;
        ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
      }
      ctx.closePath();
      const sg = ctx.createLinearGradient(0, -so, 0, so);
      sg.addColorStop(0, "#fff8e6");
      sg.addColorStop(1, "#f0b94a");
      ctx.fillStyle = sg;
      ctx.fill();
      ctx.restore();
      // star rays
      ctx.globalCompositeOperation = "lighter";
      ctx.strokeStyle = `rgba(255,230,180,${0.35 * pulse})`;
      ctx.lineWidth = 1;
      for (let i = 0; i < 4; i++) {
        const a = (i * Math.PI) / 4 + (reduce ? 0 : time * 0.15);
        const L = (m ? 40 : 60) * pulse;
        ctx.beginPath();
        ctx.moveTo(sx - Math.cos(a) * L, sy - Math.sin(a) * L);
        ctx.lineTo(sx + Math.cos(a) * L, sy + Math.sin(a) * L);
        ctx.stroke();
      }
      ctx.globalCompositeOperation = "source-over";
    };

    const drawSnow = (dt: number) => {
      ctx.fillStyle = "rgba(255,255,255,0.75)";
      for (const f of snow) {
        if (!reduce) {
          f.y += f.v * dt * 0.06;
          f.d += dt * 0.0012;
          if (f.y > 1.02) { f.y = -0.02; f.x = Math.random(); }
        }
        const x = f.x * w + Math.sin(f.d) * 10 + rot * 14 * f.r;
        ctx.globalAlpha = 0.25 + f.r * 0.25;
        ctx.beginPath();
        ctx.arc(x, f.y * h, f.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    };

    const drawSparks = () => {
      ctx.globalCompositeOperation = "lighter";
      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i];
        s.x += s.vx; s.y += s.vy; s.vy += 0.05; s.life -= 0.018;
        if (s.life <= 0) { sparks.splice(i, 1); continue; }
        const size = 18 * s.life;
        ctx.globalAlpha = s.life;
        ctx.drawImage(i % 2 ? sprites.gold : sprites.white, s.x - size / 2, s.y - size / 2, size, size);
      }
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = "source-over";
    };

    let raf = 0, last = performance.now(), visible = true;
    const frame = (now: number) => {
      const dt = Math.min(now - last, 50);
      last = now;
      const time = now / 1000;
      rot += (targetRot - rot) * 0.05;
      tilt += (targetTilt - tilt) * 0.05;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      drawSnow(dt);
      drawTree(time);
      drawGarland(time);
      drawSparks();
      if (!reduce && visible) raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);

    const io = new IntersectionObserver(([e]) => {
      const was = visible;
      visible = e.isIntersecting;
      if (visible && !was && !reduce) { last = performance.now(); raf = requestAnimationFrame(frame); }
    });
    io.observe(canvas);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      host.removeEventListener("pointermove", onMove);
      host.removeEventListener("pointerdown", onDown);
    };
  }, [treeSide, rtl]);

  return <canvas ref={ref} className={className} aria-hidden="true" />;
}
