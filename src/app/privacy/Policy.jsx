"use client";

import { useState } from "react";
import { privacyContent } from "./content";
import { Header, Footer } from "../site/Shell";

export default function Policy() {
  const [lang, setLang] = useState("en");
  const { title, intro, lastUpdated, sections } = privacyContent[lang];
  return <div className="flow" id="top">
    <Header />
    <main className="w-policy" lang={lang}>
      <h1>{title}</h1>
      <div className="w-tongues">
        {[["en", "English"], ["it", "Italiano"]].map(([id, name]) => <button key={id} lang={id} aria-pressed={lang === id} onClick={() => setLang(id)}>{name}</button>)}
      </div>
      <article>
        <p>{intro}</p>
        <p>{lastUpdated}</p>
        {sections.map(({ heading, body, list }) => <section key={heading}>
          <h2>{heading}</h2>
          {body.map(text => <p key={text}>{text}</p>)}
          {list && <ul>{list.map(item => <li key={item}>{item}</li>)}</ul>}
        </section>)}
      </article>
    </main>
    <Footer />
  </div>;
}
