"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Rov } from "./Shell";

const wave = "M0 60 C 120 10 240 10 360 60 S 600 110 720 60 S 960 10 1080 60 S 1320 110 1440 60";

// Water covers the page, waits for the next one, then drains upwards. Nereo rides along to the vehicles.
export default function Tide() {
  const box = useRef(null), busy = useRef(false), router = useRouter(), path = usePathname();
  const [trip, setTrip] = useState(null);
  const phase = trip && (!trip.covered ? "rise" : path === trip.from ? "wait" : "leave");

  useEffect(() => {
    const click = event => {
      const link = event.target.closest?.("a[href]");
      if (!link || event.defaultPrevented || event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || link.target || link.download) return;
      const url = new URL(link.href), from = location.pathname;
      if (url.origin !== location.origin || url.pathname === from) return;
      event.preventDefault();
      if (busy.current) return;
      const to = url.pathname + url.search + url.hash;
      if (matchMedia("(prefers-reduced-motion: reduce)").matches) return router.push(to);
      busy.current = true;
      router.prefetch(to);
      setTrip({ to, from, rov: ["/", "/drive"].includes(url.pathname) });
    };
    document.addEventListener("click", click);
    return () => document.removeEventListener("click", click);
  }, [router]);

  // The top layer keeps the water above the open menu.
  useEffect(() => { box.current.togglePopover(Boolean(trip)); }, [trip]);
  useEffect(() => {
    if (phase !== "wait") return;
    const stuck = setTimeout(() => location.assign(trip.to), 8000);
    return () => clearTimeout(stuck);
  }, [phase, trip]);

  const ended = event => {
    if (event.target !== event.currentTarget) return;
    if (phase === "rise") { router.push(trip.to); setTrip({ ...trip, covered: true }); }
    else { busy.current = false; setTrip(null); }
  };
  return <div ref={box} popover="manual" className="w-tide" data-phase={phase ?? undefined} data-rov={trip?.rov || undefined} onAnimationEnd={ended} aria-hidden="true">
    {trip && <>
      <svg viewBox="0 0 1440 120" preserveAspectRatio="none"><path d={wave + " V120 H0Z"} /></svg>
      <b />
      <svg viewBox="0 0 1440 120" preserveAspectRatio="none"><path d={wave + " V0 H0Z"} /></svg>
      {trip.rov && <div className="w-ride">
        <svg viewBox="0 0 260 1000" aria-hidden="true"><path d="M330 0C370 420 100 640 135 1000" /></svg>
        <Rov width={260} sizes="520px" loading="eager" />
      </div>}
    </>}
  </div>;
}
