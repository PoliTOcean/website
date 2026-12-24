"use client";

import Image from "next/image";
import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import { animate, motion, useMotionValue, useMotionValueEvent, useReducedMotion, useScroll, useSpring, useTransform } from "motion/react";
import { Arrow, Team } from "../site/shared";
import { Header, Footer } from "../site/Shell";
import Liquid from "../site/Liquid";
import { outside } from "../site/outside";
import Film from "./Film";
import { openAt, sequence } from "./sequence";
import { vehicles } from "./vehicles";
import Boards from "./Boards";
import Plunge from "./Plunge";
import anchors from "./anchors.json";
import water from "./water.webp";

const stills = require.context("./", false, /\.webp$/);
const still = (id, name) => stills(`./${id}-${name}.webp`).default;
const steps = [["Vehicles", 0], ["Exploded", 0.7], ["Drawing", 1]];

// A phone held upright opens one vehicle at a time, twice as large. Keep in step with flow.css.
const upright = "(max-width: 760px) and (orientation: portrait)";
const watch = notify => {
  const query = matchMedia(upright);
  query.addEventListener("change", notify);
  return () => query.removeEventListener("change", notify);
};

function Parts({ vehicle: { id, name, parts } }) {
  const dialog = useRef(null);
  const [detail, setDetail] = useState(0);
  const part = parts[detail];
  const step = by => setDetail((detail + by + parts.length) % parts.length);
  // Each line starts at the edge of its plus sign, wherever the label ends at this size.
  const box = useRef(null);
  const [starts, setStarts] = useState([]);
  useLayoutEffect(() => {
    const measure = () => {
      const frame = box.current.getBoundingClientRect(), unit = 1000 / frame.width;
      if (frame.width) setStarts([...box.current.querySelectorAll("button")].map(button => {
        const plus = button.lastChild.getBoundingClientRect();
        return [((button.className ? plus.left - 4 : plus.right + 4) - frame.left) * unit, (plus.top + plus.height / 2 - frame.top) * unit];
      }));
    };
    const size = new ResizeObserver(measure);
    size.observe(box.current);
    document.fonts.ready.then(measure);
    return () => size.disconnect();
  }, []);
  return <>
    <div className="pointers" ref={box}>
      <svg viewBox="0 0 1000 800" aria-hidden="true">
        {starts.map(([sx, sy], i) => {
          const [ax, ay] = anchors[id][i], side = Math.sign(ax - sx);
          // Leave the label horizontally, then reach the part with one diagonal, or with a drop when it is steeper than 45 degrees.
          const bend = Math.max(sx * side + 14, ax * side - Math.abs(ay - sy)) * side, run = Math.abs(ax - bend);
          const line = `M${sx} ${sy}H${bend}L${ax} ${sy + Math.sign(ay - sy) * run}V${ay}`;
          return <g key={i}><path className="halo" d={line} /><path d={line} /><circle cx={ax} cy={ay} r="6" /></g>;
        })}
      </svg>
      {parts.map(({ name: title, label: [x, y], touch: [dx, dy] = [0, 0] }, i) => <button key={title} aria-haspopup="dialog" aria-label={`${title}, ${name}`}
        className={x > 50 ? "right" : undefined}
        style={{ "--lx": x + "%", "--ly": y + "%", "--ax": `calc(${anchors[id][i][0] / 10}% + ${dx}px)`, "--ay": `calc(${anchors[id][i][1] / 8}% + ${dy}px)` }}
        onClick={() => { setDetail(i); dialog.current.showModal(); }}>
        <b>{title}</b><span aria-hidden="true" />
      </button>)}
    </div>
    <dialog className="closeup" ref={dialog} aria-label={name + " components"} onClick={outside}>
      <button className="close" onClick={() => dialog.current.close()}>Close <i /></button>
      <div className="view"><Image key={part.name} src={still(id, part.still ?? "part" + detail)} alt={`${part.name} of ${name}, drawn from the CAD model`} fill unoptimized /></div>
      <div className="detail">
        <div aria-live="polite">
          <h2>{part.name}</h2>
          <p>{part.text}</p>
        </div>
        <div className="browse">
          <button aria-label="Previous part" onClick={() => step(-1)}><Arrow angle={180} /></button>
          <span>{detail + 1} / {parts.length}</span>
          <button aria-label="Next part" onClick={() => step(1)}><Arrow /></button>
        </div>
        <small>{name}, CAD render</small>
      </div>
    </dialog>
  </>;
}

function Vehicle({ vehicle, progress, reduced, position, away, onClick }) {
  const canvas = useRef(null);
  const idle = useMotionValue(false);
  const drift = useTransform(progress, [0, 0.3], [1, 0]);

  useEffect(() => idle.set(away), [away, idle]);
  useEffect(() => {
    if (!reduced) return sequence(canvas.current, vehicle, progress, idle);
    canvas.current.hidden = true;
  }, [progress, reduced, vehicle, idle]);

  return <motion.div className={"rov " + vehicle.id} data-away={away || undefined} style={{ "--start": drift }} onClick={onClick}>
    <canvas hidden aria-hidden="true" ref={canvas} />
    <Image className="posed" src={still(vehicle.id, position === 0 ? "start" : "end")} unoptimized fill loading="eager"
      alt={vehicle.name + (position === 0 || !vehicle.transforms ? " assembled, seen from the front" : " with its main groups separated from the frame")} />
  </motion.div>;
}

export default function Flow() {
  const journey = useRef(null);
  const jump = useRef(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: journey, offset: ["start start", "end end"] });
  const eased = useSpring(scrollYProgress, { stiffness: 440, damping: 38, mass: 0.78, restDelta: 0.0003 });
  const progress = useTransform(reduced ? scrollYProgress : eased, raw =>
    reduced ? (raw < 0.33 ? 0 : raw < 0.84 ? 0.7 : 1) : Math.min(Math.max(0, raw), 1));
  const transform = useTransform(progress, [0, 0.23], ["translateY(0%)", "translateY(-56%)"]);
  const opacity = useTransform(progress, [0, 0.1], [1, 0]);
  // The labels and the bar switch to ink as the drawing sheet passes them.
  useMotionValueEvent(progress, "change", p => {
    if (!journey.current) return; // the spring can outlive the page by a frame
    journey.current.toggleAttribute("data-ink", p > 0.86);
    document.documentElement.toggleAttribute("data-paper", p > 0.955);
  });
  useEffect(() => () => document.documentElement.removeAttribute("data-paper"), []);
  const paper = useTransform(progress, [0.74, 0.97], ["inset(100% 0 0)", "inset(0% 0 0)"]);
  const bar = useTransform(progress, value => "scaleX(" + value + ")");
  const [step, setStep] = useState(0);
  const phone = useSyncExternalStore(watch, () => matchMedia(upright).matches, () => false);
  const [chosen, setChosen] = useState("nereo");
  const away = id => phone && chosen !== id;
  const touch = useRef(null);
  // Leave the screen edge to the browser's back gesture, and vertical moves to the page.
  const swipe = {
    onTouchStart: ({ touches: [finger, second] }) => { touch.current = phone && step && !second && finger.clientX > 28 ? finger : null; },
    onTouchEnd: ({ changedTouches: [finger] }) => {
      if (!touch.current) return;
      const x = finger.clientX - touch.current.clientX, y = finger.clientY - touch.current.clientY;
      if (Math.abs(x) > 48 && Math.abs(x) > 2 * Math.abs(y)) setChosen(x < 0 ? "eva" : "nereo");
    },
  };
  const pose = useTransform(progress, value => value < 0.33 ? 0 : value >= openAt - 0.005 ? 2 : 1);
  const [position, setPosition] = useState(0);
  useMotionValueEvent(pose, "change", setPosition);

  const chapter = useTransform(progress, p => p < 0.16 ? 0 : p < 0.85 ? 1 : 2);
  useMotionValueEvent(chapter, "change", setStep);

  useEffect(() => () => jump.current?.(), []);

  function navigate(i) {
    const section = journey.current;
    const distance = section.offsetHeight - window.innerHeight;
    const to = section.offsetTop + steps[i][1] * distance;
    jump.current?.();
    if (reduced) return window.scrollTo(0, to);
    const controller = new AbortController();
    const animation = animate(window.scrollY, to, {
      duration: Math.min(1.16, 0.14 + Math.abs(window.scrollY - to) / distance * 1.16),
      ease: [0.3, 0.32, 0.72, 0.92],
      onUpdate: y => window.scrollTo(0, y),
      onComplete: () => controller.abort(),
    });
    jump.current = () => {
      animation.stop();
      controller.abort();
    };
    // Stop before the first wheel delta is applied, then leave all scrolling native.
    for (const event of ["pointerdown", "wheel", "touchstart", "keydown"]) {
      window.addEventListener(event, jump.current, { passive: event !== "wheel", signal: controller.signal });
    }
  }

  return <div className="flow" id="top">
    <a className="skip" href="#team">Skip animation</a>
    <Header />
    <main>
      <section ref={journey} className="journey" aria-label="Inside Nereo and EVA">
        <div className="stage" data-step={step} {...swipe}>
          <div className="backdrop"><Image className="ocean-floor" src={water} alt="" fill unoptimized preload /></div>
          <motion.div className="invitation" style={{ opacity, transform }} inert={step !== 0}>
            <h1>Underwater<br />robotics.</h1>
            <div>
            <p>Meet Nereo and EVA, the inspection robots we designed and built at Politecnico di Torino.</p>
            <div className="actions">
              <Liquid onClick={event => {
                if (!event.detail) journey.current.querySelector(".footing button:nth-child(2)").focus({ preventScroll: true });
                navigate(1);
              }}>Look inside <Arrow angle={90} /></Liquid>
              <Film />
            </div>
            </div>
          </motion.div>
          <div className="footing">
            <nav aria-label="Vehicle views">
              {steps.map(([title], i) => <button key={title} aria-current={step === i ? "step" : undefined}
                onClick={() => navigate(i)}>{title}</button>)}
              <div className="line"><motion.div style={{ transform: bar }} /></div>
            </nav>
            <span>{step ? "Illustrative separation" : ""}</span>
          </div>
          {vehicles.map(vehicle => <Vehicle key={vehicle.id} vehicle={vehicle} progress={progress} reduced={reduced} position={position}
            away={away(vehicle.id)} onClick={() => { if (phone && !step) { setChosen(vehicle.id); navigate(1); } }} />)}
          <motion.div className="paper" style={{ clipPath: paper }} aria-hidden="true">
            {vehicles.map(({ id }) => <div key={id} className={"rov " + id} data-away={away(id) || undefined}><Image src={still(id, "drawing")} alt="" fill unoptimized loading="eager" /></div>)}
          </motion.div>
          {vehicles.map(vehicle => <div key={vehicle.id} className={`rov inspect ${vehicle.id}`} data-away={away(vehicle.id) || undefined} inert={position !== 2 || away(vehicle.id)}><Parts vehicle={vehicle} /></div>)}
          <div className="choice" inert={step === 0}>
            <div role="group" aria-label="Vehicle">
              {vehicles.map(({ id, name }) => <button key={id} aria-pressed={chosen === id} onClick={() => setChosen(id)}>{name}</button>)}
            </div>
          </div>
          <div className="names" data-start={step === 0 || undefined}>
            {vehicles.map(({ id, name }) => <span key={id} className={id}>{name}</span>)}
          </div>
        </div>
      </section>
      <Plunge />
      <Boards />
      <Team />
    </main>
    <Footer />
  </div>;
}
