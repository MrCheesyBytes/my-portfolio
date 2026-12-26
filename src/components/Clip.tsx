'use client';

import { useEffect, useRef, useState } from 'react';

/** A silent looping video that plays only while on screen and can always be paused. */
export default function Clip({ src, poster, loop = true }: { src: string; poster?: string; loop?: boolean }) {
  const ref = useRef<HTMLVideoElement>(null);
  const stopped = useRef(false);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    stopped.current = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting && !stopped.current && !v.ended) v.play().catch(() => {});
        else v.pause();
      },
      { threshold: 0.35 },
    );
    io.observe(v);
    return () => io.disconnect();
  }, []);

  const press = () => {
    const v = ref.current;
    if (!v) return;
    stopped.current = !v.paused;
    if (v.paused) v.play().catch(() => {});
    else v.pause();
  };

  return (
    <>
      <video
        ref={ref} src={src} poster={poster} loop={loop} muted playsInline preload="metadata"
        onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} aria-hidden="true"
      />
      <button type="button" className="clip-button" onClick={press}>
        {playing ? 'Pause video' : 'Play video'}
      </button>
    </>
  );
}
