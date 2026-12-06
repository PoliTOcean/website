import Image from "next/image";
import AutoVideo from "../../AutoVideo";

export default function ContentCard({ title, children, imageSource, imageAlt, imagePosition = 'left', bgDark = false }) {
    const isReverse = imagePosition === 'right';

    const isVideo = imageSource?.match(/\.(mp4|webm)$/i);

    return (
        <section className={`${bgDark ? "bg-ocean-dark" : "bg-sea-light"} py-20`}>
            <div className={`max-w-7xl mx-auto px-6 flex flex-col ${isReverse ? 'md:flex-row-reverse' : 'md:flex-row'} items-center gap-12`}>
                {imageSource && (
                    <div className={`relative w-full md:w-7/12 rounded-card overflow-hidden shadow-2xl ring-1 ring-ocean-dark/10 ${isVideo ? "aspect-[4/3]" : "aspect-[3/2]"}`}>
                        {isVideo ? (
                        <AutoVideo lazy src={imageSource} label="video" className="w-full h-full object-cover object-[50%_60%]" />
                            ) : (
                        <Image src={imageSource} alt={imageAlt || title} fill sizes="(max-width: 768px) 100vw, 58vw" className="object-cover" />
                        )}
                    </div>
                )}

                <div className="w-full md:w-1/2 flex flex-col gap-6">
                    <span className="h-1 w-14 rounded-full bg-gradient-to-r from-teal to-sonar" aria-hidden />
                    <h2 className={`text-4xl md:text-5xl font-bold leading-tight ${bgDark ? "text-sea-light" : "text-ocean-dark"}`}>
                        {title}
                    </h2>
                    <div className={`${bgDark ? "text-sea-light" : "text-ocean-dark"} text-base md:text-lg leading-relaxed`}>
                        {children}
                    </div>
                </div>
            </div>
        </section>
    );
}