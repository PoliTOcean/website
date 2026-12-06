export const DONATE_URL = "https://sostieni.polito.it/team/?team=t26";

export default function DonateHero() {
    return (
        <section className="relative overflow-hidden bg-gradient-to-b from-blue-deep via-sky-deep to-sky-darker py-24 border-t border-white/25">
            <div className="absolute inset-0 bubbles-layer" />
            <div className="absolute inset-0 bubbles-layer bubbles-layer-mid" />
            <div className="absolute inset-0 bubbles-layer bubbles-layer-far" />

            <div className="relative mx-auto max-w-6xl px-6 text-center text-sea-light">
                <span className="inline-block rounded-full border border-white/25 bg-white/10 px-4 py-1.5 text-[11px] uppercase tracking-[0.2em] text-sea-light mb-6">Support the team</span>
                <h1 className="hero-title !text-sea-light whitespace-normal">Help us dive deeper.</h1>
                <p className="mt-4 hero-desc !whitespace-normal max-w-2xl mx-auto">
                    PoliTOcean is built entirely by students. Every donation — large or small — turns
                    directly into parts, prototypes and hours of hands-on engineering.
                </p>

                <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
                    <a href={DONATE_URL} target="_blank" rel="noreferrer" className="btn-outline-sea-lg">
                        Donate Now
                    </a>
                    <a href="#where-it-goes" className="btn-outline-sea-lg">
                        See Where It Goes
                    </a>
                </div>
            </div>
        </section>
    );
}
