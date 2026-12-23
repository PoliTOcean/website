"use client";

import { Header, Footer, Tow } from "../site/Shell";
import Liquid from "../site/Liquid";
import { totalMembers, totalDivisions } from "../data/teamStats";
import Voyage from "./Voyage";
import Waters from "./Waters";
import Ashore from "./Ashore";
import Crew from "./Crew";

// Encoded ahead of time from the camera original: a sharp 4K AVIF takes about 25 s, too long to make on request.
const group = [1280, 1920, 2560, 3840, 5952].map(w => `/AboutUsAssets/team/2026-${w}.avif ${w}w`).join(", ");
const blur = "data:image/webp;base64,UklGRoYAAABXRUJQVlA4IHoAAADQAwCdASoYAA0APu1iqU2ppaQiMAgBMB2JZwAAOwzI2gcI5ccnrAAA/MiF5FHtnpdmAe+KpXpuKp4doaGg+RtQwIZUfX/pbIDPtB0sRyHHqcUsOlPZvFoUFLDvjDG0NH/cbaEHEKOqWGd+ciHUkdzg2110nB1ZyQAAAA==";

export default function About() {
  return <div className="flow about" id="top">
    <a className="skip" href="#team">Skip to the team</a>
    <Header />
    <main>
      <section className="gathering">
        <h1>Individually we are one drop, together we are an Ocean.</h1>
        <p>We are the student team that has built underwater robots at Politecnico di Torino since 2017.
          Today {totalMembers} of us work across {totalDivisions} divisions.</p>
        <picture>
          <source type="image/avif" srcSet={group} sizes="(max-width: 760px) 125vw, 100vw" />
          <img src="/AboutUsAssets/team/2026-1920.webp" alt="The PoliTOcean team gathered in a courtyard in Turin"
            width={5952} height={3348} fetchPriority="high" style={{ background: `center / cover url(${blur})` }} />
        </picture>
      </section>
      <Voyage />
      <Waters />
      <Ashore />
      <Crew />
      <section className="join">
        <h2>Work with us.</h2>
        <div>
          <Liquid as="a" href="/join">Join the team</Liquid>
          <Liquid as="a" href="/contact">Propose a collaboration</Liquid>
          <Tow href="/">See our vehicles</Tow>
        </div>
      </section>
    </main>
    <Footer />
  </div>;
}
