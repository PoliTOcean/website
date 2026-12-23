import { Header, Rov, Tow } from "./site/Shell";
import "./home/home.css";

export const metadata = { title: "Page not found • PoliTOcean" };

export default function NotFound() {
  return <div className="flow" id="top">
    <Header />
    <main className="w-lost">
      <div className="w-hang" aria-hidden="true">
        <svg viewBox="0 0 100 100" preserveAspectRatio="none"><path d="M78 0 C 92 34, 30 66, 52 100" vectorEffect="non-scaling-stroke" /></svg>
        <div className="w-dive"><i /><Rov width={400} loading="eager" /></div>
      </div>
      <h1>Nothing down here.</h1>
      <p>This page doesn’t exist, or it has moved.</p>
      <Tow href="/">Back to home</Tow>
    </main>
  </div>;
}
