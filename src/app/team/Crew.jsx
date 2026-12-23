"use client";

import Image from "next/image";
import { useState } from "react";
import team from "../data/teamOrganogram.json";
import { Arrow } from "../site/shared";

const plain = text => text.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();
const [mate, research] = ["mate", "rd"].map(id => team.board.find(area => area.id === id));
const departments = [
  ["MATE", mate, "Takes part in the MATE ROV Competition, held every year in North America."],
  ["R&D", research, "Works with companies, runs tests and studies in marine robotics, and supports theses."],
];

const lead = (person, role) => ({ ...person, role });
const rows = [
  { name: "Management", members: team.management, leads: [] },
  ...team.projects.map(({ name, heads }) => ({ name: name + " project", members: [], leads: heads.map(p => lead(p, "Head of project")) })),
  ...team.divisions.map(({ name, hods = [], tods = [], members = [] }) => ({
    name, members,
    leads: [...hods.map(p => lead(p, `Head, ${p.area}`)), ...tods.map(p => lead(p, `Technical officer, ${p.area}`))],
  })),
];
// Without a head, name the people who do the work.
const faces = ({ leads, members }) => {
  const heads = leads.filter(p => p.role.startsWith("Head"));
  return (heads.length ? heads : members).map(p => p.name).join(", ");
};

function Person({ person: { name, role, photo, linkedin }, match = true }) {
  const initials = name.split(" ").map(word => word[0]).join("").slice(0, 2);
  return <div className="person" data-dim={!match || undefined}>
    <div className="portrait">
      {photo ? <Image src={"/AboutUsAssets/organogramPhotos/" + photo.replace("foto/", "")} alt="" fill sizes="(max-width: 760px) 62vw, 24vw" />
        : <span aria-hidden="true">{initials}</span>}
    </div>
    <p>{linkedin ? <a href={linkedin} aria-label={name + " on LinkedIn"}>{name}<Arrow angle={-45} /></a> : <b>{name}</b>}
      <span>{role}</span></p>
  </div>;
}

export default function Crew() {
  const [open, setOpen] = useState(null);
  const [query, setQuery] = useState("");
  const q = plain(query);
  const matches = ({ name }) => plain(name).includes(q);
  const shown = q ? rows.filter(row => [...row.leads, ...row.members].some(matches)) : rows;
  const top = [team.leader, ...departments.flatMap(([, area]) => [area.pm, area.cto])];
  const found = q ? new Set([...top, ...rows.flatMap(row => [...row.leads, ...row.members])].filter(matches).map(p => plain(p.name))).size : 0;

  return <section className="crew" id="team" aria-labelledby="crew-title">
    <div className="crew-head">
      <h2 id="crew-title">Who does what.</h2>
      <label>Find someone
        <input type="search" value={query} onChange={event => setQuery(event.target.value)} autoComplete="off" />
      </label>
      <p role="status">{q && (found ? `${found} ${found === 1 ? "person" : "people"} found` : `No one called “${query}”. Try just the surname.`)}</p>
    </div>

    <div className="helm" hidden={!!q && !top.some(matches)}>
      <Person person={team.leader} match={matches(team.leader)} />
      {departments.map(([name, area, text]) => <div className="department" key={name}>
        <h3>{name}</h3>
        <p>{text}</p>
        <div>{[area.pm, area.cto].map(p => <Person key={p.name} person={p} match={matches(p)} />)}</div>
      </div>)}
    </div>

    <ul className="divisions">
      {shown.map(({ name, leads, members }) => {
        const expanded = q ? true : open === name;
        const id = "crew-" + name.replace(/\W+/g, "-");
        return <li key={name} data-open={expanded || undefined}>
          <h3><button aria-expanded={expanded} aria-controls={id} disabled={!!q}
            onClick={() => setOpen(expanded ? null : name)}>
            <span>{name}</span>
            <span className="heads">{faces({ leads, members })}</span>
            <span className="count">{leads.length + members.length}<span className="quiet"> people</span></span>
            <i />
          </button></h3>
          <div className="drawer" id={id} inert={!expanded}><div>
            <div className="roster">
              {!!leads.length && <div className="leads">{leads.map(p => <Person key={p.role + p.name} person={p} match={matches(p)} />)}</div>}
              {!!members.length && <ul className="members">{members.map(p => <li key={p.name} data-dim={!matches(p) || undefined}>{p.name}</li>)}</ul>}
            </div>
          </div></div>
        </li>;
      })}
    </ul>
  </section>;
}
