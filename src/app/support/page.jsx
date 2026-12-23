import Image from "next/image";
import { Header, Footer } from "../site/Shell";
import Liquid from "../site/Liquid";
import Descent from "./Descent";
import "../home/home.css";
import "./support.css";

export const metadata = { title: "Support us • PoliTOcean" };

const uses = [
  ["Parts and materials", "Thrusters, sensors, cameras, housings and the many small components a robot needs."],
  ["Prototypes and tests", "3D printing, machining and time in the pool."],
  ["The MATE ROV Competition", "Travel and shipping, so the robot and the team get there."],
];

export default function Page() {
  return <div className="flow support" id="top">
    <Header />
    <main>
      <Descent />
      <section className="s-uses" aria-labelledby="s-uses">
        <h2 id="s-uses">What your donation pays for.</h2>
        <dl>{uses.map(([title, text]) => <div key={title}><dt>{title}</dt><dd>{text}</dd></div>)}</dl>
      </section>
      <section className="s-firms" aria-labelledby="s-firms">
        <Image src="/AboutUsAssets/events/biennale-visitors.webp" alt="A PoliTOcean member showing Nereo to visitors in a Turin square"
          width={1600} height={1067} sizes="(max-width: 760px) 100vw, 55vw" />
        <div>
          <h2 id="s-firms">Are you a company?</h2>
          <p>You can support us with funds, components, software or technical advice. Tell us what you have in mind.</p>
          <Liquid as="a" href="/contact">Propose a collaboration</Liquid>
        </div>
      </section>
    </main>
    <Footer />
  </div>;
}
