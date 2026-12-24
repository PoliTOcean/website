"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import Liquid from "../site/Liquid";
import { Arrow } from "../site/shared";
import { Tow } from "../site/Shell";
import { targets } from "./dynamics";
import poster from "./poster.webp";

// The two hands of the real controller: ahead and sideways on the left, depth and turn on the right.
const keys = {
  KeyW: ["surge", 1], KeyS: ["surge", -1], KeyD: ["sway", 1], KeyA: ["sway", -1],
  ArrowUp: ["heave", 1], ArrowDown: ["heave", -1], ArrowRight: ["yaw", 1], ArrowLeft: ["yaw", -1],
};
const DEADBAND = 0.08;
// Marks further round than this wait at the end of the compass, in degrees.
const EDGE = 44;
const clamp = value => Math.max(-1, Math.min(1, value));
const time = seconds => (seconds >= 60 ? Math.floor(seconds / 60) + " min " : "") + Math.floor(seconds % 60) + " s";

function Stick({ name, handRef, labels, caps }) {
  const pad = useRef(null);
  const drag = event => {
    const box = pad.current.getBoundingClientRect(), reach = box.width * 0.34;
    const x = (event.clientX - box.left - box.width / 2) / reach, y = (box.top + box.height / 2 - event.clientY) / reach;
    const far = Math.max(1, Math.hypot(x, y));
    handRef.current = { x: x / far, y: y / far };
  };
  const release = () => { handRef.current = { x: 0, y: 0 }; };
  return <div className="d-stick" role="group" aria-label={name}>
    <div ref={pad} className="d-pad" onPointerDown={event => { event.currentTarget.setPointerCapture(event.pointerId); drag(event); }}
      onPointerMove={event => { if (event.currentTarget.hasPointerCapture(event.pointerId)) drag(event); }}
      onPointerUp={release} onPointerCancel={release} onLostPointerCapture={release} onContextMenu={event => event.preventDefault()}>
      {caps.map((cap, i) => <kbd key={i}>{cap}</kbd>)}
      <i />
    </div>
    <span>{labels}</span>
  </div>;
}

export default function Dive() {
  const sea = useRef(null), canvas = useRef(null), dive = useRef(null);
  const left = useRef({ x: 0, y: 0 }), right = useRef({ x: 0, y: 0 }), held = useRef(new Set());
  // idle, dive, done, or failed when the browser cannot draw the scene.
  const [mode, setMode] = useState("idle");
  const [ready, setReady] = useState(false), [model, setModel] = useState(false), [outside, setOutside] = useState(false);
  const [shots, setShots] = useState([]), [say, setSay] = useState(""), [took, setTook] = useState(0);

  useEffect(() => {
    let gone = false, created;
    const ui = name => sea.current.querySelector(name);
    const now = { surge: 0, sway: 0, heave: 0, yaw: 0 };
    let hint = "";
    const tell = next => { if (next !== hint) setSay(hint = next); };
    const pilot = {
      command(dt) {
        const want = { surge: left.current.y, sway: left.current.x, heave: right.current.y, yaw: right.current.x };
        for (const code of held.current) want[keys[code][0]] += keys[code][1];
        // The standard gamepad layout matches the one our pilots use.
        const pad = [...navigator.getGamepads?.() ?? []].find(found => found?.mapping === "standard");
        if (pad) { want.sway += pad.axes[0]; want.surge -= pad.axes[1]; want.yaw += pad.axes[2]; want.heave -= pad.axes[3]; }
        for (const axis in now) {
          const value = Math.abs(want[axis]) < DEADBAND ? 0 : clamp(want[axis]);
          now[axis] += (value - now[axis]) * (1 - Math.exp(-dt / 0.09));
          if (!value && Math.abs(now[axis]) < 0.02) now[axis] = 0;
        }
        const [a, b] = sea.current.querySelectorAll(".d-pad i");
        a.style.translate = `${now.sway * 100}% ${now.surge * -100}%`;
        b.style.translate = `${now.yaw * 100}% ${now.heave * -100}%`;
        return now;
      },
      draw({ state, altitude, sights, filmed, seen, held: share, x, y, onScreen }) {
        const heading = ((-state.yaw * 180 / Math.PI) % 360 + 360) % 360, tape = ui(".d-tape");
        tape.style.setProperty("--heading", heading.toFixed(2));
        const end = bearing => Math.abs(bearing) > EDGE ? Math.sign(bearing) : 0;
        sights.forEach(({ bearing, distance }, i) => {
          const mark = tape.children[i + 1];
          // At each end of the compass only the nearest mark is shown.
          mark.hidden = Boolean(filmed[i]) || Boolean(end(bearing)) && sights.some((other, j) => !filmed[j] && end(other.bearing) === end(bearing) && other.distance < distance);
          mark.style.setProperty("--off", Math.max(-EDGE, Math.min(EDGE, bearing)).toFixed(2));
          mark.dataset.side = ["left", "", "right"][end(bearing) + 1];
          mark.lastChild.textContent = `${Math.round(distance)} m`;
        });
        ui(".d-deep").textContent = (-state.y).toFixed(1);
        ui(".d-high").textContent = altitude.toFixed(1);
        const ring = ui(".d-ring");
        ring.hidden = seen < 0 || !onScreen;
        ring.style.translate = `${(x + 1) * 50}cqw ${(1 - y) * 50}cqh`;
        ring.style.setProperty("--held", share.toFixed(3));
        const closest = Math.min(...sights.filter((_, i) => !filmed[i]).map(({ distance }) => distance));
        tell(state.taut ? "That’s all the cable we have. Turn back."
          : seen >= 0 ? "Hold it in the picture."
          : closest < 4.5 ? "It’s close. Get within 3 metres and centre it."
          : altitude > 3.5 && !filmed.some(Boolean) ? "Go down, and turn towards a yellow mark."
          : "Follow a yellow mark on the compass.");
      },
    };
    import("./scene").then(({ createDive }) => {
      if (gone) return;
      created = dive.current = createDive(canvas.current, {
        still: matchMedia("(prefers-reduced-motion: reduce)").matches, pilot,
        onModel: () => setModel(true), onLost: () => setMode("failed"),
        onShot(i, photo, seconds) {
          setShots(taken => {
            const next = [...taken];
            next[i] = photo;
            return next;
          });
          setTook(seconds);
        },
      });
      setReady(true);
    }).catch(error => {
      if (gone) return;
      console.warn("The dive cannot start.", error);
      setMode("failed");
    });
    return () => { gone = true; created?.dispose(); dive.current = null; };
  }, []);

  const count = shots.filter(Boolean).length;
  const enter = () => { setShots([]); setOutside(false); setMode("dive"); dive.current.dive(); };
  const leave = useCallback(() => { setOutside(false); setMode("idle"); dive.current?.rest(); }, []);
  const look = useCallback(() => setOutside(was => { dive.current.look(!was); return !was; }), []);

  useEffect(() => {
    if (mode !== "dive" || count < targets.length) return;
    // Leave the last photo a moment before the logbook covers the sea.
    const wait = setTimeout(() => { dive.current?.finish(); setMode("done"); }, 900);
    return () => clearTimeout(wait);
  }, [count, mode]);

  // Move the focus with the scene, and hide the site's bar while someone is driving.
  const was = useRef(mode);
  useEffect(() => {
    document.documentElement.toggleAttribute("data-pinned", mode === "dive");
    const next = { dive: ".d-hud", done: ".d-log .w-button", idle: ".d-intro .w-button" }[mode];
    if (was.current !== mode && next) sea.current.querySelector(next).focus({ preventScroll: true });
    was.current = mode;
    return () => document.documentElement.removeAttribute("data-pinned");
  }, [mode]);

  useEffect(() => {
    if (mode !== "dive") return;
    const down = held.current;
    const press = event => {
      if (event.ctrlKey || event.metaKey || event.altKey) return;
      if (event.code === "Escape") return leave();
      if (event.code === "KeyC" && model && !event.repeat) return look();
      if (!keys[event.code]) return;
      event.preventDefault();
      down.add(event.code);
    };
    const lift = event => down.delete(event.code), drop = () => down.clear();
    addEventListener("keydown", press);
    addEventListener("keyup", lift);
    addEventListener("blur", drop);
    return () => { drop(); removeEventListener("keydown", press); removeEventListener("keyup", lift); removeEventListener("blur", drop); };
  }, [mode, model, leave, look]);

  return <main ref={sea} className="d-sea" data-mode={mode} data-ready={ready || undefined}>
    <Image className="d-still" src={poster} alt="Nereo above a seagrass meadow, on its yellow cable" fill sizes="100vw" preload />
    <canvas ref={canvas} aria-hidden="true" />

    <section className="d-intro" inert={mode !== "idle" && mode !== "failed"}>
      <h1>Drive Nereo.</h1>
      {mode === "failed" ? <>
        <p>The dive needs WebGL, and this browser can’t run it right now. Reload the page, or see the robot on the home page.</p>
        <Tow href="/">See Nereo</Tow>
      </> : <>
        <p>Take our robot down to a seagrass meadow. Three things are hidden there: find them and get them on camera.</p>
        <p className="d-turn"><svg width="28" height="28" viewBox="0 0 28 28" aria-hidden="true"><rect x="8" y="3" width="12" height="22" rx="2.5" /><path d="M12.5 21.5h3" /></svg>Turn your phone sideways.</p>
        <Liquid onClick={enter} disabled={!ready}>{ready ? <>Dive <Arrow angle={90} /></> : "Getting ready…"}</Liquid>
        <small>It turns like the real Nereo: we used our pool recordings. The speed is an estimate.</small>
      </>}
    </section>

    <div className="d-hud" role="application" aria-label="Nereo’s controls" tabIndex={-1} inert={mode !== "dive"}>
      <button className="d-plate d-end" onClick={leave}>End dive</button>
      <div className="d-read">
        <div className="d-tape" aria-hidden="true">
          <div>{Array.from({ length: 73 }, (_, i) => i * 10 - 180).map(at => {
            const point = { 0: "N", 90: "E", 180: "S", 270: "W" }[(at + 360) % 360];
            return <span key={at} style={{ "--at": at }} data-point={point ? "" : undefined}>{point ?? ""}</span>;
          })}</div>
          {targets.map(({ name }) => <em key={name}><svg width="14" height="9" viewBox="0 0 14 9"><path d="M0 0h14L7 9Z" /></svg><b /></em>)}
        </div>
        <p><span><b className="d-deep">1.2</b> m deep</span><span><b className="d-high">5.4</b> m above the seabed</span></p>
      </div>
      <button className="d-plate d-view" onClick={look} disabled={!model} aria-pressed={outside}>{outside ? "Nereo’s camera" : "Outside view"}</button>
      <div className="d-ring" aria-hidden="true" hidden><svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="46" /><circle cx="50" cy="50" r="46" pathLength="1" /></svg></div>
      <p className="d-say" role="status">{say}</p>
      <Stick name="Left stick: move" handRef={left} labels="Move" caps={["W", "A", "S", "D"]} />
      <ol className="d-roll" aria-label="Photos">
        {targets.map(({ name }, i) => <li key={name} data-taken={shots[i] ? "" : undefined}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {shots[i] ? <img src={shots[i]} alt={name} /> : null}<span>{name}</span>
        </li>)}
      </ol>
      <Stick name="Right stick: depth and turn" handRef={right} labels="Depth and turn" caps={[-90, 180, 90, 0].map(angle => <Arrow key={angle} angle={angle} />)} />
    </div>

    <section className="d-log" inert={mode !== "done"} aria-labelledby="d-log">
      <div>
        <h2 id="d-log">All three on camera in {time(took)}.</h2>
        <div className="d-photos">{targets.map(({ name }, i) => shots[i] && <figure key={name}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={shots[i]} alt={`${name}, photographed through Nereo’s camera`} /><figcaption>{name}</figcaption>
        </figure>)}</div>
        <p>This meadow is invented. Nereo filmed the real one in Liguria, 23 metres down.</p>
        <div className="d-next"><Liquid onClick={enter}>Dive again</Liquid><a href="/team">See the real dives <Arrow /></a></div>
      </div>
    </section>
  </main>;
}
