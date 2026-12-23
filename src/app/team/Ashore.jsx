import Image from "next/image";

// Oldest first. Put new photos in public/AboutUsAssets/events. An empty `photos` shows a placeholder.
const files = "/AboutUsAssets/events/";
const events = [
  { id: "aet", title: "A&T", when: "Turin, February 2026",
    text: "Nereo with its floats open, on the Politecnico di Torino stand.",
    photos: [{ src: files + "aet-stand.webp", alt: "Two people behind Nereo on a trade fair stand, next to a PoliTOcean banner" }] },
  { id: "biennale", title: "Biennale Tecnologia", when: "Turin, April 2026",
    text: "We brought EVA and Nereo to a stand in the city centre.",
    photos: [
      { src: files + "biennale-visitors.webp", alt: "A PoliTOcean member showing Nereo to visitors in a Turin square" },
      { src: files + "biennale-stand.webp", alt: "Visitors gathered at the PoliTOcean stand, seen from behind" },
    ] },
  { id: "pistoia", title: "MDM Lab, University of Florence", when: "Pistoia, May 2026",
    text: "We visited the lab that developed the underwater robot FeelHippo.",
    photos: [{ src: files + "mdm-lab.webp", alt: "PoliTOcean members talking with researchers around an underwater vehicle in the lab" }] },
];

export default function Ashore() {
  return <section className="ashore" aria-labelledby="ashore-title">
    <h2 id="ashore-title">And back on land.</h2>
    {events.map(({ id, title, when, text, photos }) => <figure key={id}>
      {photos.map(({ src, alt }) => <div key={src}><Image src={src} alt={alt} fill sizes="(max-width: 760px) 100vw, 60vw" /></div>)}
      {!photos.length && <p className="vacant"><b>Photo missing</b><span>public/AboutUsAssets/events/{id}</span></p>}
      <figcaption><h3>{title}</h3>{when && <p>{when}</p>}{text && <p>{text}</p>}</figcaption>
    </figure>)}
  </section>;
}
