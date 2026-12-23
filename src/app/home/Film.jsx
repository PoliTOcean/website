"use client";

import { useRef, useState } from "react";
import { useReducedMotion } from "motion/react";
import { outside } from "../site/outside";

// Seconds at which each place starts in robots-in-water.mp4.
const places = [
  { name: "Orfù", from: 0, note: "EVA in the lake, May 2025" },
  { name: "Po", from: 10.8, note: "Nereo with the river police of Turin, December 2025" },
  { name: "Avigliana", from: 18, note: "Nereo with the civil protection divers, November 2026" },
  { name: "Liguria", from: 25.2, note: "Nereo above the seagrass, May 2026" },
];

export default function Film() {
  const dialog = useRef(null), video = useRef(null), bars = useRef(null);
  const [now, setNow] = useState(0), [paused, setPaused] = useState(true);
  const reduced = useReducedMotion();
  const play = () => video.current.play().catch(() => {});
  const toggle = () => video.current.paused ? play() : video.current.pause();
  const tick = () => {
    const { currentTime: time, duration = 29 } = video.current;
    const at = places.findLastIndex(({ from }) => time >= from);
    setNow(at);
    places.forEach(({ from }, i) => {
      const to = places[i + 1]?.from ?? duration;
      bars.current.children[i].style.setProperty("--played", Math.max(0, Math.min(1, (time - from) / (to - from))));
    });
  };
  return <>
    <button className="film-open" onClick={() => { dialog.current.showModal(); video.current.preload = "auto"; if (!reduced) play(); }}>
      <svg width="35" height="35" viewBox="0 0 36 36" aria-hidden="true">
        <circle cx="18" cy="18" r="17" stroke="currentColor" fill="none" />
        <path d="M15 12 24 18 15 24Z" fill="currentColor" />
      </svg>
      Watch them dive
    </button>
    <dialog className="reelfilm" aria-label="Our robots in the water" ref={dialog} onClick={outside} onClose={() => video.current.pause()}>
      <video ref={video} src="/HomeAssets/robots-in-water.mp4" poster="/HomeAssets/robots-in-water.webp" muted loop playsInline preload="none"
        aria-label={places[now].note} onClick={toggle} onTimeUpdate={tick} onPlay={() => setPaused(false)} onPause={() => setPaused(true)} />
      <button className="reelfilm-close" onClick={() => dialog.current.close()}>Close</button>
      <div className="reelfilm-bar">
        <button aria-label={paused ? "Play" : "Pause"} onClick={toggle}>
          <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d={paused ? "M6 3 21 12 6 21Z" : "M5 3h5v18H5ZM14 3h5v18h-5Z"} /></svg>
        </button>
        <div ref={bars} role="group" aria-label="Places">
          {places.map(({ name, from }, i) => <button key={name} aria-current={i === now ? "true" : undefined}
            onClick={() => { setNow(i); video.current.currentTime = from + .05; if (!reduced) play(); }}>{name}</button>)}
        </div>
        <p>{places[now].note}</p>
      </div>
    </dialog>
  </>;
}
