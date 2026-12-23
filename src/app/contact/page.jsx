import Image from "next/image";
import { Header, Footer } from "../site/Shell";
import Letter from "./Letter";
import "../home/home.css";
import "./contact.css";

export const metadata = { title: "Contact • PoliTOcean" };

export default function Page() {
  return <div className="flow contact" id="top">
    <Header />
    <main>
      <section className="c-write">
        <div>
          <h1>Write to us.</h1>
          <p>Ask about our robots, propose a collaboration or invite us to an event.</p>
          <p>To join the team, see <a href="/join">how to apply</a>.</p>
        </div>
        <Letter />
      </section>
      <section className="c-find" aria-labelledby="c-find">
        <div>
          <h2 id="c-find">Where to find us.</h2>
          <address>DET Electronics Department<br />Politecnico di Torino<br />Corso Castelfidardo 39<br />10129 Turin, Italy</address>
          <a href="https://www.google.com/maps/search/?api=1&query=Corso+Castelfidardo+39+Torino">Open in Google Maps</a>
          <a href="mailto:politocean@gmail.com">politocean@gmail.com</a>
        </div>
        <Image src="/Polito-Maps.jpg" alt="Map of Politecnico di Torino with our location" width={466} height={407} />
      </section>
    </main>
    <Footer />
  </div>;
}
