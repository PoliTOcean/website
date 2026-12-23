import Image from "next/image";
import team from "../data/teamOrganogram.json";
import { totalMembers, totalDivisions } from "../data/teamStats";
import { Header, Footer, apply } from "../site/Shell";
import Liquid from "../site/Liquid";
import Rounds from "./Rounds";
import "../home/home.css";
import "./join.css";

export const metadata = { title: "Join us • PoliTOcean" };

const steps = [
  ["You apply", "While the round is open", "Fill in the application form."],
  ["We email you", "Within 10 days of the form closing", "We tell you whether you’ve been selected for an interview."],
  ["We meet", "At a time you book", "The interview is a chance to get to know each other."],
  ["You get an answer", "About a week after the interview", "We let you know if you’re in, yes or no."],
];

export default function Page() {
  return <div className="flow joining" id="top">
    <Header />
    <main>
      <section className="j-open">
        <div>
          <h1>Build underwater robots with us.</h1>
          <p>We are {totalMembers} students in {totalDivisions} divisions. Together we design our robots, build them and test them in the water.</p>
          <Liquid as="a" href={apply}>Apply to the team</Liquid>
        </div>
        <Image src="/AboutUsAssets/team/avigliana-2026.webp" alt="The PoliTOcean team waving from the lake shore at Avigliana, seen from a drone"
          width={2727} height={1390} sizes="(max-width: 760px) 160vw, 100vw" quality={90} preload />
      </section>
      <Rounds />
      <section className="j-pact" aria-labelledby="j-pact">
        <h2 id="j-pact">There are no required weekly hours. We ask for two things.</h2>
        <div><h3>Be clear about your time.</h3><p>Tell us how much you can give, and tell us when that changes.</p></div>
        <div><h3>Finish what you accept.</h3><p>Once you take on a piece of work, see it through to the end.</p></div>
      </section>
      <section className="j-steps" aria-labelledby="j-steps">
        <h2 id="j-steps">What happens when you apply.</h2>
        <ol>{steps.map(([title, when, text]) => <li key={title}><h3>{title}</h3><b>{when}</b><p>{text}</p></li>)}</ol>
      </section>
      <section className="j-where" aria-labelledby="j-where">
        <div>
          <h2 id="j-where">Where you could work.</h2>
          <p>Not sure which one suits you? Write to <a href="mailto:politocean@gmail.com">politocean@gmail.com</a>.</p>
        </div>
        <ul>
          {team.divisions.map(({ name, hods = [] }) => <li key={name}>
            <h3>{name}</h3>
            {!!hods.length && <p>Led by {hods.map(p => p.name).join(" and ")}</p>}
          </li>)}
        </ul>
        <Liquid as="a" href="/team#team">Meet everyone</Liquid>
      </section>
    </main>
    <Footer />
  </div>;
}
