"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { motion, useMotionValueEvent, useReducedMotion, useScroll, useSpring, useTransform } from "motion/react";
import { competitions } from "../data/competitions";

const years = competitions.map(({ year }) => Number(year));
const first = years[0];
const last = years.at(-1);
const place = year => (year - first) / (last - first) * 100;

export default function Voyage() {
  const list = useRef(null);
  const reduced = useReducedMotion();
  const [active, setActive] = useState(0);
  const { scrollYProgress } = useScroll({ target: list, offset: ["start start", "end end"] });
  // Every edition is one screen tall. Hold each year while its photo is centred, then roll to the next.
  const turn = useTransform(scrollYProgress, p => {
    const at = p * (years.length - 1);
    const from = Math.min(Math.floor(at), years.length - 2);
    const t = Math.min(1, Math.max(0, (at - from - 0.25) / 0.5));
    return from + (reduced ? Math.round(t) : t * t * (3 - 2 * t));
  });
  // The digits follow a little late, so the change stays visible when a swipe jumps to the next edition.
  const eased = useSpring(turn, { stiffness: 42, damping: 13 });
  const shown = reduced ? turn : eased;
  const roll = useTransform(shown, t => `translateY(${-t * 100 / years.length}%)`);
  const sail = useTransform(shown, t => {
    const from = Math.min(Math.floor(t), years.length - 2);
    return `translateX(${place(years[from] + (years[from + 1] - years[from]) * (t - from))}%)`;
  });
  useMotionValueEvent(turn, "change", t => setActive(Math.round(t)));
  // On touch screens each swipe stops at one edition, but only while the timeline is on screen.
  const snap = on => document.documentElement.toggleAttribute("data-voyage", on);
  useMotionValueEvent(scrollYProgress, "change", p => snap(p > 0 && p < 1));
  useEffect(() => () => snap(false), []);

  return <section className="voyage" aria-labelledby="voyage-title">
    <div className="dial">
      <h2 id="voyage-title">Our trips to the MATE ROV Competition.</h2>
      <div className="year" aria-hidden="true">
        <span>20</span>
        <span className="reel"><motion.span style={{ transform: roll }}>
          {years.map(year => <span key={year}>{String(year).slice(2)}</span>)}
        </motion.span></span>
      </div>
      <p className="aboard" aria-hidden="true">with <b key={competitions[active].rov}>{competitions[active].rov === "NEREO" ? "Nereo" : "EVA"}</b></p>
      <nav className="course" aria-label="Competition years">
        <motion.i style={{ transform: sail }} />
        {years.map((year, i) => <a key={year} className="course-year" href={"#y" + year} style={{ left: place(year) + "%" }}
          aria-label={String(year)} aria-current={i === active ? "true" : undefined}>’{String(year).slice(2)}</a>)}
      </nav>
    </div>
    <ol ref={list}>
      {competitions.map(({ year, location, theme, photo, rov }, i) => <li key={year} id={"y" + year}>
        <figure>
          <Image src={photo} alt={`PoliTOcean at the ${year} competition in ${location}`} width={1400} height={933}
            sizes="(max-width: 760px) 90vw, 58vw" loading={i ? "lazy" : "eager"} />
          <figcaption>
            <h3><span className="quiet">{year}, {rov === "NEREO" ? "Nereo" : "EVA"}. </span>{location}</h3>
            {!theme.includes("World Championship") && <p>{theme.replace(":MATE", ": MATE")}</p>}
          </figcaption>
        </figure>
      </li>)}
    </ol>
  </section>;
}
