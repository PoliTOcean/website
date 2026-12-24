"use client";

import Image from "next/image";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { animate, motion, useMotionValue, useReducedMotion, useSpring, useTransform, useVelocity } from "motion/react";
import Logo from "./Logo";
import nereo from "./nereo.webp";
import { Arrow } from "./shared";
import Liquid from "./Liquid";

export const apply = "https://forms.gle/wSkuQH84DqKWDomn7";
export const places = [["Home", "/"], ["Drive Nereo", "/drive"], ["The team", "/team"], ["Join us", "/join"], ["Support us", "/support"], ["Contact", "/contact"]];

export const Rov = ({ width, ...props }) => <Image src={nereo} alt="" width={width} sizes={width * 2 + "px"} draggable={false} {...props} />;

// A link to the vehicles: Nereo turns on its light.
export const Tow = ({ children, ...props }) => <a {...props} className="w-button w-tow"><span>{children}</span><Rov width={76} /></a>;

// Nereo hangs from its cable, swims to the link you point at and lights it.
export function Menu() {
  const here = usePathname();
  const dialog = useRef(null), list = useRef(null), water = useRef(null), reduced = useReducedMotion();
  const [lit, setLit] = useState(0);
  const x = useMotionValue(0), y = useMotionValue(0), room = useRef({ rov: 0, depth: 0, from: 0 });
  const lean = useTransform([useVelocity(x), useVelocity(y)], ([vx, vy]) => Math.max(-14, Math.min(14, vx * .012 - vy * .007)));
  const tilt = useSpring(lean, { stiffness: 140, damping: 13 });
  // A taut cable between the surface and Nereo. A plain strip that turns and stretches: a drawn curve makes Firefox drop frames.
  const cable = useTransform([x, y], ([left, at]) => {
    const { rov, depth, from } = room.current, endX = left + rov * .52, endY = at + rov * .17;
    const across = from - endX, up = endY + depth + 20;
    return `translate(${endX}px, ${endY}px) rotate(${Math.atan2(across, up)}rad) scaleY(${Math.hypot(across, up) / 1000})`;
  });
  const swim = (i, jump, spring = { stiffness: 210, damping: 24 }) => {
    const links = [...list.current.children], { offsetWidth: rov, offsetHeight: tall } = water.current.querySelector(".w-dive");
    const at = links[i].offsetTop + links[i].offsetHeight / 2 - rov * .44;
    // Nereo is taller than a line, so it also stays clear of the names above and below.
    const beside = links.filter(link => link.offsetTop < at + tall && link.offsetTop + link.offsetHeight > at);
    const edge = Math.max(...beside.map(link => link.offsetLeft + link.offsetWidth));
    const { offsetWidth: w, offsetTop: depth } = water.current, widest = Math.max(...links.map(link => link.offsetWidth));
    const to = [Math.min(edge + rov * .2, w - rov), at];
    room.current = { rov, depth, from: Math.min(w * .82, w - 40, widest + rov * .9) };
    setLit(i);
    [x, y].forEach((value, n) => jump || reduced ? value.jump(to[n]) : animate(value, to[n], { type: "spring", ...spring }));
  };
  const open = () => {
    dialog.current.showModal();
    const start = Math.max(0, places.findIndex(([, href]) => href === here));
    swim(start, true);
    if (reduced) return;
    y.jump(-water.current.offsetTop - 220);
    swim(start, false, { stiffness: 90, damping: 15 });
  };
  // Turning a tablet moves the names.
  useEffect(() => {
    const turn = () => { if (dialog.current.open) swim(lit, true); };
    addEventListener("resize", turn);
    return () => removeEventListener("resize", turn);
  });
  const point = event => { const link = event.target.closest("a"); if (link) swim([...list.current.children].indexOf(link)); };
  // Links within this page only close the menu. The others leave with the tide.
  const follow = event => {
    const link = event.target.closest("a");
    if (!link || link.origin !== location.origin || link.pathname !== here) return;
    dialog.current.close();
    if (!link.hash) { event.preventDefault(); scrollTo(0, 0); }
  };
  return <>
    <Liquid className="w-open" onClick={open} aria-haspopup="dialog">
      <svg width="20" height="14" viewBox="0 0 20 14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
        <path d="M1 3c3-3 6-3 9 0s6 3 9 0M1 11c3-3 6-3 9 0s6 3 9 0" /></svg>Menu
    </Liquid>
    <dialog ref={dialog} className="w-menu" aria-label="Navigation">
      <button className="w-close" onClick={() => dialog.current.close()}>Close</button>
      <div ref={water}>
        <div className="w-bob" aria-hidden="true">
          <motion.div className="w-cable" style={{ transform: cable }} />
          <motion.div className="w-dive" style={{ x, y, rotate: tilt }}><i /><Rov width={210} sizes="420px" loading="eager" /></motion.div>
        </div>
        <nav ref={list} onClick={follow} onPointerOver={point} onPointerDown={point} onFocus={point}>
          {places.map(([name, href], i) => <a key={name} href={href} aria-current={href === here ? "page" : undefined} data-lit={i === lit || undefined}>{name}</a>)}
        </nav>
      </div>
      <Liquid as="a" href={apply}>Apply to the team</Liquid>
    </dialog>
  </>;
}

// Only the logo and the menu. The logo gets a dark plate once you scroll. The bar leaves on the way down and returns on the way up.
export function Header() {
  const bar = useRef(null), up = useRef(null);
  useEffect(() => {
    let last = scrollY;
    const move = () => {
      if (!bar.current) return; // a scroll can arrive while the page is changing
      const y = scrollY, journey = document.querySelector(".journey");
      const start = journey ? journey.offsetHeight - 80 : 8;
      bar.current.toggleAttribute("data-solid", y > start);
      up.current.toggleAttribute("data-on", y > Math.max(start, innerHeight * 1.5));
      if (Math.abs(y - last) < 6 && y > start) return;
      bar.current.toggleAttribute("data-away", y > last && y > start + 160);
      last = y;
    };
    move();
    addEventListener("scroll", move, { passive: true });
    return () => removeEventListener("scroll", move);
  }, []);
  const rise = () => scrollTo({ top: 0, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });
  return <>
    <header className="w-bar" ref={bar}>
      {/* Tide listens for clicks on plain links to play the page change. */}
      {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
      <a className="brand" href="/" aria-label="PoliTOcean home"><Logo /></a>
      <Menu />
    </header>
    <button className="w-up" ref={up} aria-label="Back to top" onClick={rise}><Arrow angle={-90} /></button>
  </>;
}

const columns = [
  ["Explore", places.slice(0, 3)],
  ["Get involved", places.slice(3)],
  ["Follow us", [["Instagram", "https://www.instagram.com/politocean/"], ["LinkedIn", "https://www.linkedin.com/company/team-politocean/"], ["YouTube", "https://www.youtube.com/@politocean"]]],
];

export function Footer() {
  return <footer className="w-footer">
    <div className="w-links">
      <div><Logo /><address>Corso Castelfidardo 39<br />10129 Turin, Italy<br /><a href="mailto:politocean@gmail.com">politocean@gmail.com</a></address></div>
      {columns.map(([title, links]) => <nav key={title} aria-label={title}><h2>{title}</h2>{links.map(([name, href]) => <a key={name} href={href}>{name}</a>)}</nav>)}
    </div>
    <div className="w-thanks"><Image src="/Politecnico-banner.png" alt="Politecnico di Torino" width={263} height={116} /><p>Thank you to Politecnico di Torino for its guidance and resources.</p></div>
    <div className="w-legal"><span>© 2017–2026 PoliTOcean. Designed by Davide Colabella.</span><a href="/privacy">Privacy policy</a></div>
  </footer>;
}
