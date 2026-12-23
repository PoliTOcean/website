"use client";

import { useState } from "react";
import { motion, useReducedMotion, useSpring, useTransform, useVelocity } from "motion/react";
import { Rov } from "../site/Shell";
import Liquid from "../site/Liquid";

const DONATE_URL = "https://sostieni.polito.it/team/?team=t26";

const amounts = [
  ["€10", "Cables, fasteners and other small parts."],
  ["€25", "A batch of 3D-printed parts for a prototype."],
  ["€50", "Sensors and electronics."],
  ["€100+", "A step towards our next robot and the competition."],
];
// How far down the tank Nereo hangs, in percent, for each amount.
const depth = i => 16 + i * 19;

// The more you give, the deeper Nereo goes.
export default function Descent() {
  const [chosen, setChosen] = useState(1);
  const reduced = useReducedMotion();
  const at = useSpring(depth(1), { stiffness: 38, damping: 11, mass: 1.1 });
  const top = useTransform(at, v => v + "%");
  const cable = useTransform(at, v => `M82 0 C 90 ${v * .4}, 62 ${v * .55}, 52 ${v}`);
  const rotate = useTransform(useVelocity(at), v => Math.max(-10, Math.min(10, v * -.12)));
  const choose = i => { setChosen(i); if (reduced) at.jump(depth(i)); else at.set(depth(i)); };
  return <section className="s-descent">
    <div>
      <h1>Help our robots go deeper.</h1>
      <p>We are a student team. Donations pay for parts, tests and the trip to the competition.</p>
      <fieldset>
        <legend>What different amounts can cover</legend>
        {amounts.map(([sum], i) => <label key={sum}>
          <input type="radio" name="amount" checked={chosen === i} onChange={() => choose(i)} /><span>{sum}</span>
        </label>)}
      </fieldset>
      <p className="s-buys" aria-live="polite">{amounts[chosen][1]}</p>
      <Liquid as="a" href={DONATE_URL}>Donate</Liquid>
      <small>You choose the final amount on the Politecnico di Torino website, which handles the payment.</small>
    </div>
    <div className="s-tank" aria-hidden="true">
      <svg viewBox="0 0 100 100" preserveAspectRatio="none"><motion.path d={cable} vectorEffect="non-scaling-stroke" /></svg>
      {amounts.map(([sum], i) => <b key={sum} style={{ top: depth(i) + "%" }} data-on={i === chosen || undefined}>{sum}</b>)}
      <motion.div style={{ top, rotate }}><Rov width={360} sizes="(max-width: 760px) 380px, 760px" loading="eager" /></motion.div>
    </div>
  </section>;
}
