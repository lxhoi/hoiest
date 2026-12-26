'use client';

import {useEffect, useRef} from 'react';

interface Props {
  src: string;
  poster: string;
  label: string;
}

/** Silent looping preview. It starts once the page has loaded, plays only while on screen, and stays on its poster for reduced motion. */
export default function GalleryVideo({src, poster, label}: Props) {
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = ref.current;
    if (!video || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const observer = new IntersectionObserver(([entry]) => {
      // Browsers may refuse to autoplay, for example in low power mode. The poster stays up then.
      if (entry.isIntersecting) video.play().catch(() => {});
      else video.pause();
    });
    const start = () => observer.observe(video);
    if (document.readyState === 'complete') start();
    else window.addEventListener('load', start, {once: true});
    return () => {
      window.removeEventListener('load', start);
      observer.disconnect();
    };
  }, []);

  return (
    <video
      ref={ref}
      src={src}
      poster={poster}
      aria-label={label}
      width={1920}
      height={1080}
      muted
      loop
      playsInline
      preload="none"
      className="block w-full h-auto"
    />
  );
}
