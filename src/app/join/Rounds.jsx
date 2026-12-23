"use client";

import { useEffect, useRef, useSyncExternalStore } from "react";
import { animate, motion, useInView, useMotionValue, useReducedMotion, useTransform } from "motion/react";
import { Rov } from "../site/Shell";

const months = ["September", "October", "November", "December", "January", "February", "March", "April", "May", "June", "July", "August"];
const rounds = [1, 6];
// The academic year as a water line. `at` counts months from 1 September, the tide is high in each round.
const surface = at => 66 - 44 * Math.max(...rounds.map(m => Math.exp(-(((at - m - .5) / .85) ** 2)))) + Math.sin(at * 4) * 1.4;
const line = Array.from({ length: 121 }, (_, i) => `${i * 10},${surface(i / 10).toFixed(2)}`).join(" L");

// The page is prerendered, so today's date is only known in the browser.
const still = () => () => {};
const today = () => { const now = new Date(); return (now.getMonth() + 4) % 12 + (now.getDate() - 1) / 31; };

export default function Rounds() {
  const at = useSyncExternalStore(still, today, () => null);
  const tank = useRef(null), seen = useInView(tank, { once: true, amount: .5 }), reduced = useReducedMotion();
  const place = useMotionValue(.9);
  const left = useTransform(place, v => v / 12 * 100 + "%"), top = useTransform(place, v => surface(v) + "%");
  const rotate = useTransform(place, v => (surface(v + .1) - surface(v - .1)) * 1.6);
  useEffect(() => {
    if (at === null || !seen) return;
    const to = Math.max(.9, Math.min(11.1, at));
    if (reduced) return place.jump(to);
    const swim = animate(place, to, { duration: 2.4, ease: [.45, 0, .2, 1] });
    return () => swim.stop();
  }, [at, seen, reduced, place]);

  const month = at === null ? null : Math.floor(at), open = rounds.includes(month);
  const next = months[rounds.find(m => m > month) ?? rounds[0]];
  return <section className="j-rounds" aria-labelledby="j-rounds">
    <h2 id="j-rounds">We usually take applications in October and March.</h2>
    <p>{month !== null && (open ? `It’s ${months[month]}, so this is usually the time to apply.` : `It’s ${months[month]}. The next round is usually in ${next}.`)}</p>
    <div className="j-tank" ref={tank} aria-hidden="true">
      <motion.div className="j-now" style={{ left, top, rotate }}><Rov width={200} sizes="520px" /></motion.div>
      <svg viewBox="0 0 1200 100" preserveAspectRatio="none"><path d={`M${line} V100 H0Z`} /></svg>
      {rounds.map(m => <b key={m} style={{ left: (m + .5) / 12 * 100 + "%" }}>{months[m]}</b>)}
    </div>
  </section>;
}
