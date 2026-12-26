'use client';

import {useEffect, useRef} from 'react';

interface Props {
  /** An .mp4 with a still of its first frame beside it, under the same name, as .webp. */
  src: string;
}

/** Silent looping cover. Downloads and plays only while on screen, and stays on its still for reduced motion. */
export default function CoverVideo({src}: Props) {
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = ref.current;
    if (!video || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const observer = new IntersectionObserver(([entry]) => {
      // Browsers may refuse to autoplay, for example in low power mode. The still stays up then.
      if (entry.isIntersecting) video.play().catch(() => {});
      else video.pause();
    });
    observer.observe(video);
    return () => observer.disconnect();
  }, []);

  return (
    <video
      ref={ref}
      src={src}
      poster={src.replace(/\.mp4$/, '.webp')}
      aria-hidden="true"
      muted
      loop
      playsInline
      preload="none"
      className="absolute inset-0 w-full h-full object-cover"
    />
  );
}
