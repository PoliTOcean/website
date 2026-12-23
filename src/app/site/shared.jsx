import Image from "next/image";
import Liquid from "./Liquid";
import { totalMembers, totalDivisions } from "../data/teamStats";

export function Arrow({ angle = 0 }) {
  return <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth="1.7" style={{ transform: "rotate(" + angle + "deg)" }}>
    <path d="M3 12h17M13 4l8 8-8 8" />
  </svg>;
}

export function Team() {
  return (
    <section className="team" id="team">
      <Image src="/AboutUsAssets/AboutUsOurMission.jpg" alt="PoliTOcean students at the Politecnico di Torino" width={2400} height={1350} sizes="(max-width: 760px) 90vw, 55vw" />
      <div>
        <h2>Built by students<br />in Turin.</h2>
        <p>Since 2017, we’ve built and tested underwater robots at Politecnico di Torino. Today, {totalMembers} students work across {totalDivisions} divisions.</p>
        <Liquid as="a" href="/team">Meet the team</Liquid>
        <a href="/contact">Propose a collaboration <Arrow /></a>
      </div>
    </section>
  );
}
