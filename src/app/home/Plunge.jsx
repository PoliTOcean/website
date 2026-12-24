"use client";

import Image from "next/image";
import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import poster from "../drive/poster.webp";
import { Tow } from "../site/Shell";

// The way into the simulator. The picture climbs faster than the page, so scrolling feels like going down.
export default function Plunge() {
  const sea = useRef(null), reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: sea, offset: ["start end", "end start"] });
  const transform = useTransform(scrollYProgress, [0, 1], reduced ? ["translateY(-8%)", "translateY(-8%)"] : ["translateY(0%)", "translateY(-16%)"]);
  return <section ref={sea} className="plunge" aria-labelledby="plunge-title">
    <motion.div style={{ transform }}><Image src={poster} alt="" fill sizes="(max-width: 760px) 190vw, 120vw" /></motion.div>
    <h2 id="plunge-title">Now drive it.</h2>
    <p>Take Nereo down to a seagrass meadow and find three hidden things. It works on your phone too.</p>
    <Tow href="/drive">Drive Nereo</Tow>
  </section>;
}
