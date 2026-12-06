'use client';

import { useEffect, useRef, useState } from 'react';

// Decorative looping video with a pause control. Starts paused when the user asks for
// reduced motion; with `lazy` the file is only requested when it is about to be seen.
export default function AutoVideo({ src, className, label = 'video', poster, lazy = false }) {
    const ref = useRef(null);
    const [playing, setPlaying] = useState(true);
    const [active, setActive] = useState(!lazy);
    const [reduced, setReduced] = useState(false);

    useEffect(() => {
        setReduced(window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    }, []);

    useEffect(() => {
        if (!lazy || active) return;
        const io = new IntersectionObserver(([e]) => e.isIntersecting && setActive(true), { rootMargin: '300px' });
        io.observe(ref.current);
        return () => io.disconnect();
    }, [lazy, active]);

    useEffect(() => {
        const v = ref.current;
        if (!v || !active) return;
        if (reduced) { v.pause(); setPlaying(false); } else { v.play().catch(() => {}); setPlaying(true); }
    }, [active, reduced]);

    const toggle = () => {
        const v = ref.current;
        if (!v) return;
        if (v.paused) { v.play(); setPlaying(true); } else { v.pause(); setPlaying(false); }
    };

    return (
        <>
            <video
                ref={ref}
                src={active ? src : undefined}
                poster={poster}
                className={className}
                autoPlay={!reduced}
                muted
                loop
                playsInline
                preload={lazy ? 'none' : 'metadata'}
                aria-hidden="true"
            />
            <button
                type="button"
                onClick={toggle}
                aria-label={`${playing ? 'Pause' : 'Play'} ${label}`}
                className="absolute bottom-4 right-4 z-20 flex h-11 w-11 items-center justify-center rounded-full border border-white/30 bg-black/50 text-white transition-colors hover:bg-black/70"
            >
                <svg viewBox="0 0 24 24" className="h-5 w-5" fill="currentColor" aria-hidden="true">
                    {playing ? <path d="M6 5h4v14H6zM14 5h4v14h-4z" /> : <path d="M8 5v14l11-7z" />}
                </svg>
            </button>
        </>
    );
}
