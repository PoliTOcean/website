'use client';

import Image from 'next/image';
import { useMemo, useState } from 'react';
import teamData from '../data/teamOrganogram.json';
import { totalDivisions, totalMembers } from '../data/teamStats';
import { trackPointer } from '../../spotlight';

const variants = {
    default: 'bg-white/5 border border-white/10 rounded-lg p-4',
    pm:      'bg-white/5 border border-white/10 rounded-lg p-4',
    cto:     'bg-white/5 border border-white/10 rounded-lg p-4',
    leader:  'bg-white/10 border border-sonar/30 rounded-xl p-5',
};

function getInitials(name) {
    return name
        .split(' ')
        .map(word => word[0])
        .join('')
        .toUpperCase();
}

function Avatar({ name, photo, compact = false }) {
    const [imgError, setImgError] = useState(false);
    const sizeClass = compact ? 'w-20 h-20 md:w-24 md:h-24 text-lg' : 'w-16 h-16 md:w-20 md:h-20 text-base';
    const sizePx = compact ? 96 : 80;

    if (photo && !imgError) {
        return (
            <div className={`relative flex-shrink-0 ${sizeClass} rounded-full overflow-hidden`}>
                <Image
                    src={`/AboutUsAssets/organogramPhotos/${photo.replace('foto/', '')}`}
                    alt={name}
                    fill
                    sizes={`${sizePx * 2}px`}
                    quality={90}
                    className="rounded-full object-cover object-[center_20%] border border-white/20"
                    onError={() => setImgError(true)}
                />
            </div>
        );
    }

    return (
        <div className={`flex-shrink-0 ${sizeClass} rounded-full bg-gradient-to-br from-sonar to-teal flex items-center justify-center font-bold text-abyss`}>
            {getInitials(name)}
        </div>
    );
}

function PersonCard({ role, name, linkedin, photo, variant = 'default', compact = false }) {
    return (
        <div
            className={`${variants[variant]} spotlight w-full transition-colors hover:border-sonar/40`}
            onPointerMove={trackPointer}
        >
            <div className="flex items-center gap-3">
                <Avatar name={name} photo={photo} compact={compact} />
                <div className="min-w-0">
                    <div className="text-[11px] uppercase tracking-widest text-sea-light/60 font-semibold">{role}</div>
                    <div className="text-base md:text-lg font-bold text-sea-light leading-tight text-balance">{name}</div>
                </div>
                {linkedin && (
                    <a
                        href={linkedin}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`${name} on LinkedIn`}
                        className="relative z-10 ml-auto flex h-11 w-11 flex-shrink-0 items-center justify-center text-sea-light/60 hover:text-sonar transition"
                    >
                        <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
                            <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 0 1-2.063-2.065 2.064 2.064 0 1 1 2.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/>
                        </svg>
                    </a>
                )}
            </div>
        </div>
    );
}

const normalize = (v) => v.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();

// Every browsable section as groups of people, so tabs and search share one model.
const sections = [
    { id: 'management', label: 'Management', groups: [{ title: null, people: teamData.management.map((p) => ({ ...p, role: 'Management' })), variant: 'pm' }] },
    { id: 'projects', label: 'Projects', groups: teamData.projects.map((pr) => ({ title: pr.name, people: pr.heads.map((p) => ({ ...p, role: `HoP · ${pr.name}` })), variant: 'cto' })) },
    ...teamData.divisions.map((d) => ({
        id: d.name,
        label: d.name,
        groups: [
            { title: 'Head of Division', people: (d.hods || []).map((p) => ({ ...p, role: `HoD · ${p.area}` })), variant: 'leader' },
            { title: 'Technical Officer', people: (d.tods || []).map((p) => ({ ...p, role: `ToD · ${p.area}` })), variant: 'pm' },
            { title: 'Team Members', people: (d.members || []).map((p) => ({ ...p, role: 'Member' })), variant: 'default' },
        ].filter((g) => g.people.length),
    })),
];

const countOf = (sec) => sec.groups.reduce((n, g) => n + g.people.length, 0);

// Flex rows centered: a short last row sits in the middle instead of leaving the right side empty.
const gridClass = 'flex flex-wrap justify-center gap-3';
const cellClass = 'flex w-full sm:w-[calc((100%-0.75rem)/2)] lg:w-[calc((100%-1.5rem)/3)] min-[1500px]:w-[calc((100%-2.25rem)/4)]';

function Browser() {
    const [active, setActive] = useState(sections[0].id);
    const [query, setQuery] = useState('');
    const [scope, setScope] = useState(null); // chip picked while searching

    const q = normalize(query);

    // One filter, two inputs: the text narrows people, the chips narrow sections.
    // While searching, chips show how many people match in each section.
    const matches = useMemo(() => {
        // Searching: a person with two roles (e.g. Head of Project and Head of Division)
        // shows once, in the first section, with the roles joined.
        const seen = new Map();
        const keep = (p) => {
            if (!q) return [p];
            const key = normalize(p.name);
            const first = seen.get(key);
            if (first) {
                first.role += ` / ${p.role}`;
                return [];
            }
            const copy = { ...p };
            seen.set(key, copy);
            return [copy];
        };
        return sections.map((sec) => ({
            sec,
            groups: sec.groups
                .map((g) => ({ ...g, people: g.people.filter((p) => !q || normalize(p.name).includes(q)).flatMap(keep) }))
                .filter((g) => g.people.length),
        }));
    }, [q]);
    const countFor = (m) => m.groups.reduce((n, g) => n + g.people.length, 0);

    const shown = q
        ? matches.filter((m) => countFor(m) && (!scope || m.sec.id === scope))
        : matches.filter((m) => m.sec.id === active);

    const pick = (id) => {
        if (q) setScope((cur) => (cur === id ? null : id));
        else setActive(id);
    };
    const selected = (id) => (q ? scope === id : active === id);

    return (
        <div className="space-y-6">
            <div className="space-y-3">
                <label htmlFor="org-search" className="sr-only">Search a team member</label>
                <input
                    id="org-search"
                    type="search"
                    value={query}
                    onChange={(e) => { setQuery(e.target.value); setScope(null); }}
                    placeholder="Search a team member…"
                    autoComplete="off"
                    className="mx-auto block w-full max-w-xl min-h-11 rounded-full border border-white/20 bg-white/5 px-5 text-center text-base text-sea-light placeholder:text-sea-light/50 focus:border-sonar focus:outline-none"
                />
                <div className="flex flex-wrap justify-center gap-2">
                    {matches.map((m) => {
                        const n = countFor(m);
                        const empty = q && n === 0;
                        return (
                            <button
                                key={m.sec.id}
                                type="button"
                                disabled={empty}
                                aria-pressed={selected(m.sec.id)}
                                onClick={() => pick(m.sec.id)}
                                className={`min-h-11 rounded-full border px-4 text-sm font-semibold transition-colors disabled:opacity-30 disabled:cursor-not-allowed ${
                                    selected(m.sec.id)
                                        ? 'bg-sonar text-abyss border-sonar'
                                        : 'border-white/20 text-sea-light/80 hover:border-sonar/60 hover:text-sea-light'
                                }`}
                            >
                                {m.sec.label} <span className="opacity-70 font-normal">· {q ? n : countOf(m.sec)}</span>
                            </button>
                        );
                    })}
                </div>
            </div>

            <div className="space-y-8" aria-live="polite">
                {shown.length === 0 && (
                    <p className="py-10 text-center text-sea-light/70">
                        No one named “{query}”. Check the spelling or try just the surname.
                    </p>
                )}
                {shown.map(({ sec, groups }) => (
                    <div key={sec.id} className="space-y-6">
                        {q && <h3 className="text-center text-sm font-bold uppercase tracking-widest text-sonar">{sec.label}</h3>}
                        {groups.map((g) => (
                            <div key={g.title || sec.id} className="space-y-2">
                                {g.title && (q ? <h4 className="text-center text-xs uppercase tracking-widest text-sea-light/70 font-semibold">{g.title}</h4> : <h3 className="text-center text-xs uppercase tracking-widest text-sea-light/70 font-semibold">{g.title}</h3>)}
                                <div className={gridClass}>
                                    {g.people.map((p) => (
                                        <div key={`${p.role}-${p.name}`} className={cellClass}>
                                            <PersonCard compact role={p.role} name={p.name} linkedin={p.linkedin} photo={p.photo} variant={g.variant} />
                                        </div>
                                    ))}
                                </div>
                            </div>
                        ))}
                    </div>
                ))}
            </div>
        </div>
    );
}

export default function Organogram() {
    const { leader, board } = teamData;
    return (
        <div className="w-full space-y-8">
            <div className="space-y-4">
                <h3 className="text-xs uppercase tracking-widest text-sea-light/70 font-semibold text-center">Board · Team Leader, CTO &amp; PM</h3>
                <div className="mx-auto max-w-sm">
                    <PersonCard compact role={leader.role} name={leader.name} linkedin={leader.linkedin} photo={leader.photo} variant="leader" />
                </div>
                <div className="mx-auto h-6 w-px bg-gradient-to-b from-sonar to-transparent" aria-hidden />
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {board.map((area) => (
                        <div key={area.id} className="rounded-xl border border-white/10 bg-white/5 p-4 space-y-3">
                            <h3 className="text-center text-sm font-bold uppercase tracking-widest text-sonar">{area.label}</h3>
                            <div className="grid gap-2">
                                {[area.pm, area.cto].filter(Boolean).map((p) => (
                                    <PersonCard key={p.name} compact role={p.role} name={p.name} linkedin={p.linkedin} photo={p.photo} variant="pm" />
                                ))}
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            <Browser />

            <p className="text-center text-sm text-sea-light/70">
                <span className="font-bold text-sea-light">{totalMembers} people</span> · <span className="font-bold text-sea-light">{totalDivisions}</span> divisions
            </p>
        </div>
    );
}
