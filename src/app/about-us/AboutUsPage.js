import dynamic from 'next/dynamic';
import ContentCard from "../home/components/ContentCard";
import SuggestionSection from "../home/components/SuggestionSection";
import CompetitionTimeline from "./components/CompetitionTimeline";
import WorkflowSection from "./components/WorkflowSection";
import { totalMembers } from "./data/teamStats";

const Organogram = dynamic(() => import('./components/Organogram'), {
    loading: () => (
        <div className="w-full space-y-6 animate-pulse">
            <div className="flex justify-center">
                <div className="w-48 h-16 rounded-xl bg-white/5" />
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {[...Array(3)].map((_, i) => (
                    <div key={i} className="h-64 rounded-xl bg-white/5" />
                ))}
            </div>
        </div>
    )
});

const metrics = [
    { label: "Members", value: String(totalMembers) },
    { label: "Founded", value: "2017" },
    { label: "Competitions", value: "MATE ROV" },
];

export default function AboutUsPage() {
    return (
        <>
        <section className="relative w-full min-h-[70vh] bg-ocean-dark text-sea-light overflow-hidden bg-[radial-gradient(60%_50%_at_85%_0%,rgba(52,153,153,0.35),transparent),radial-gradient(50%_60%_at_0%_100%,rgba(0,103,154,0.4),transparent)]">
            <div className="relative z-10 max-w-7xl mx-auto px-6 pt-28 pb-20">
            <span className="inline-block rounded-full border border-white/15 bg-white/5 px-4 py-1.5 text-[11px] uppercase tracking-[0.2em] text-sea-light/80 mb-6">
                PoliTOcean · Politecnico di Torino
            </span>
            <h1 className="text-5xl md:text-7xl font-bold leading-[1.05] max-w-4xl">
                Individually we are one drop, together we are an{" "}
                <span className="bg-gradient-to-r from-teal to-sonar bg-clip-text text-transparent">Ocean.</span>
            </h1>
            <p className="mt-5 text-lg md:text-xl text-sea-light/80 max-w-2xl">
                PoliTOcean is the student team of the Polytechnic University of Turin which, since 2017, has been building remotely operated underwater vehicles (ROVs).
                Behind every project there is passion, creativity, and teamwork: students from different disciplines work side by side, combining expertise in mechanics, electronics, software and firmware, hydrodynamics, control systems, materials, and communication.
            </p>

            <div className="mt-10 grid grid-cols-1 sm:grid-cols-3 gap-6 max-w-3xl">
                {metrics.map((item) => (
                <div key={item.label} className="rounded-2xl border border-white/15 bg-white/5 backdrop-blur px-6 py-4">
                    <div className="text-3xl font-bold text-sea-light">{item.value}</div>
                    <div className="text-xs uppercase tracking-widest text-sea-light/60 mt-1">{item.label}</div>
                </div>
                ))}
            </div>
            </div>
        </section>

        <ContentCard
            title="Our Mission"
            imageSource="/AboutUsAssets/AboutUsOurMission.jpg"
            imageAlt="Our Mission Image"
        >
            <p>
            Since 2017 we have been designing and developing ROVs—Remotely Operated Vehicles—testing them each year by taking part in the prestigious MATE ROV Competition in the USA.
            Thanks to the support of the Polytechnic University of Turin and our valued partners, we have the opportunity to experience the full ROV development process, from the early design and 3D printing stages to assembly and software development.
            </p>
        </ContentCard>

        <CompetitionTimeline />

        <section className="bg-ocean-dark text-sea-light py-20">
            <div className="max-w-[100rem] mx-auto px-6">
            <p className="text-xs uppercase tracking-[0.25em] text-sonar font-semibold mb-2">{totalMembers} people</p>
            <h2 className="text-4xl md:text-5xl font-bold mb-12 text-sea-light">Meet the Team</h2>
            <Organogram />
            </div>
        </section>

        <section className="flex justify-center items-center bg-sea-light">
            <WorkflowSection />
        </section>

        <SuggestionSection
            title="Want to collaborate with us?"
            description="Sponsorships, partnerships or student applications: get in touch with us."
            linkText="Contact us"
            linkHref="/contact"
        />
        </>
    );
}
