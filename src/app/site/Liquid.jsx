"use client";

import { useEffect, useRef } from "react";

// Surface physics adapted from Liquid Gauge by Kokonut UI (MIT, https://kokonutui.com).
const N = 24, STEP = 1 / 120;

export default function Liquid({ as: Tag = "button", rest = 0, children, ...props }) {
  const root = useRef(null), fluid = useRef(null);
  useEffect(() => {
    const el = root.current, surface = fluid.current, still = matchMedia("(prefers-reduced-motion: reduce)");
    const y = new Float64Array(N), v = new Float64Array(N);
    let level = rest, speed = 0, target = rest, frame = 0, last = 0, x = null, w = 0, h = 0;
    const draw = () => {
      let line = "";
      for (let i = 0; i < N; i++) line += `${i / (N - 1) * 100}% ${(h * (1 - level / 100) + y[i]).toFixed(1)}px,`;
      surface.style.clipPath = `polygon(${line}100% 100%,0% 100%)`;
    };
    const tick = now => {
      let time = Math.min((now - (last || now - 16)) / 1000, .05), energy = 0;
      last = now;
      for (; time > 0; time -= STEP) {
        speed += ((target - level) * 6 - speed * 4.7) * STEP;
        level += speed * STEP;
        for (let i = 0; i < N; i++) v[i] += ((y[Math.max(i - 1, 0)] + y[Math.min(i + 1, N - 1)] - 2 * y[i]) * 2600 - y[i] * 24 - v[i] * 3) * STEP;
        for (let i = 0; i < N; i++) y[i] = Math.max(-9, Math.min(9, y[i] + v[i] * STEP));
      }
      for (let i = 0; i < N; i++) energy = Math.max(energy, Math.abs(y[i]), Math.abs(v[i]) * .1);
      const moving = energy > .05 || Math.abs(target - level) + Math.abs(speed) > .2;
      if (!moving) { level = target; speed = last = 0; y.fill(0); v.fill(0); }
      draw();
      frame = moving ? requestAnimationFrame(tick) : 0;
    };
    const wake = () => {
      if (still.matches) { level = target; draw(); } else frame ||= requestAnimationFrame(tick);
    };
    const push = (clientX, force) => {
      const box = el.getBoundingClientRect(), at = (clientX - box.left) / box.width * (N - 1);
      for (let i = 0; i < N; i++) v[i] += force * Math.max(0, 1 - Math.abs(i - at) / 3);
    };
    const fill = to => () => { target = to; x = null; wake(); };
    const on = {
      pointerenter: e => { if (e.pointerType === "mouse") { push(e.clientX, 160); fill(112)(); } },
      pointermove: e => { if (x !== null && e.pointerType === "mouse") { push(e.clientX, Math.abs(e.clientX - x) * 14); wake(); } x = e.clientX; },
      pointerdown: e => { push(e.clientX, 320); fill(112)(); },
      pointerleave: e => { if (e.pointerType === "mouse") fill(rest)(); }, pointerup: e => { if (e.pointerType !== "mouse") setTimeout(fill(rest), 700); }, pointercancel: fill(rest),
      focus: () => { if (el.matches(":focus-visible")) fill(112)(); }, blur: fill(rest),
    };
    const size = new ResizeObserver(() => { w = el.clientWidth; h = el.clientHeight; if (w) draw(); });
    size.observe(el);
    for (const type in on) el.addEventListener(type, on[type]);
    return () => { size.disconnect(); cancelAnimationFrame(frame); for (const type in on) el.removeEventListener(type, on[type]); };
  }, [rest]);
  return <Tag ref={root} {...props} className={"w-button w-liquid " + (props.className ?? "")}>
    <span>{children}</span>
    <span ref={fluid} className="w-fluid" aria-hidden="true">{children}</span>
  </Tag>;
}
