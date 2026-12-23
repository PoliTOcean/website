"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { useMotionValueEvent, useScroll } from "motion/react";
import { waters } from "./waters";

export default function Waters() {
  const [open, setOpen] = useState(waters[0].id);
  // On an upright screen the panels stay pinned and the scroll itself moves them: --on is how open each one is, from 0 to 1.
  const stack = useRef(null);
  const { scrollYProgress } = useScroll({ target: stack, offset: ["start 0.4", "end end"] });
  const upright = () => matchMedia("(max-width: 1080px) and (orientation: portrait)").matches;
  useMotionValueEvent(scrollYProgress, "change", p => {
    if (!stack.current) return; // a scroll can arrive while the page is changing
    const { top, bottom } = stack.current.getBoundingClientRect(), pinned = upright();
    document.documentElement.toggleAttribute("data-pinned", pinned && top < 0 && bottom > innerHeight);
    if (!pinned) return;
    const near = Math.round(p * (waters.length - 1));
    const at = matchMedia("(prefers-reduced-motion: reduce)").matches ? near : p * (waters.length - 1);
    [...stack.current.firstChild.children].forEach((panel, i) => panel.style.setProperty("--on", Math.max(0, 1 - Math.abs(at - i)).toFixed(4)));
    setOpen(waters[near].id);
  });
  // A tap goes to the point of the scroll where that panel is open.
  const show = i => {
    if (!upright()) return setOpen(waters[i].id);
    const lead = innerHeight * .4, { top, height } = stack.current.getBoundingClientRect();
    scrollTo({ top: scrollY + top - lead + (height - innerHeight + lead) * i / (waters.length - 1), behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });
  };
  useEffect(() => () => document.documentElement.removeAttribute("data-pinned"), []);
  return <section className="waters" aria-labelledby="waters-title">
    <h2 id="waters-title">Then out of the pool.</h2>
    <p>We also take our vehicles to a river, two lakes and the sea.</p>
    <div className="stack" ref={stack}><div className="panels">
      {waters.map(({ id, place, kind, src, poster, focus, alt, date, vehicle, text }, i) => {
        const active = open === id;
        const facts = [vehicle, date].filter(Boolean).join(", ");
        const still = src.endsWith(".mp4") ? poster : src;
        return <article key={id} className={id} data-active={active || undefined}
          onPointerEnter={event => { if (event.pointerType === "mouse") setOpen(id); }}>
          {still ? <Image src={still} alt={alt} style={{ objectPosition: focus }} fill sizes="(max-width: 760px) 230vw, 110vw" />
            : <p className="vacant"><b>Photo or video missing</b><span>public/AboutUsAssets/tests/{id}</span></p>}
          <h3><button aria-expanded={active} aria-controls={"water-" + id} onClick={() => show(i)}>
            <span>{place}</span><small>{kind}</small>
          </button></h3>
          <div id={"water-" + id} className="note" hidden={!active}>{facts && <p><b>{facts}</b></p>}{text && <p>{text}</p>}</div>
        </article>;
      })}
    </div></div>
  </section>;
}
