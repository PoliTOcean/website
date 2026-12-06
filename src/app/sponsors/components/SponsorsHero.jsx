export default function SponsorsHero() {
    return (
        <section className="relative overflow-hidden bg-gradient-to-b from-blue-deep via-sky-deep to-sky-darker py-24 border-t border-white/25">
            <div className="absolute inset-0 bubbles-layer" />
            <div className="absolute inset-0 bubbles-layer bubbles-layer-mid" />
            <div className="absolute inset-0 bubbles-layer bubbles-layer-far" />
            <div className="relative mx-auto max-w-6xl px-6 text-center">
                <span className="inline-block rounded-full border border-white/25 bg-white/10 px-4 py-1.5 text-[11px] uppercase tracking-[0.2em] text-sea-light mb-6">Partners</span>
                <h1 className="hero-title !text-sea-light whitespace-normal">Our Sponsors</h1>
                <p className="mt-4 hero-desc !whitespace-normal max-w-2xl mx-auto">
                    The partners who help us build, test and push underwater innovation forward.
                </p>
            </div>
        </section>
    );
}