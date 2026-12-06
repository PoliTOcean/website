import { Link } from 'next-transition-router';

export default function SuggestionSection({ title, description, linkText, linkHref }) {
    return (
        <section className="relative bg-gradient-to-br from-ocean-dark to-abyss py-24 overflow-hidden">
            <div aria-hidden className="absolute inset-0 bg-[radial-gradient(50%_70%_at_90%_0%,rgba(52,153,153,0.3),transparent)]" />
            <div className="relative z-10 max-w-7xl mx-auto px-6 flex flex-col items-start gap-6">
                <h2 className="text-4xl md:text-6xl font-extrabold text-white leading-tight">
                    {title}
                </h2>
                {description && (
                    <p className="text-sea-light/70 text-lg md:text-xl max-w-xl leading-relaxed">
                        {description}
                    </p>
                )}
                <Link href={linkHref} className="mt-2 inline-block border-2 border-sea-light bg-sea-light rounded-btn hover:bg-sonar hover:border-sonar text-ocean-dark font-semibold text-base min-h-12 px-8 py-3 rounded-full transition-colors">
                    {linkText}
                </Link>
            </div>
        </section>
    );
}