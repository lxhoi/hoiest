'use client';

import {useEffect, useRef, useState} from 'react';
import Image from 'next/image';
import LoopVideo from './LoopVideo';

interface Props {
  src: string;
  /** CSS aspect ratio that overrides the one the grid gives the cover. */
  ratio?: string;
  /** Load straight away, for covers visible when the page opens. */
  eager?: boolean;
}

/**
 * Requests its image or video only when the cover is about to scroll into view. Browsers' own
 * lazy loading starts thousands of pixels early, and some covers are GIFs of 8-26 MB.
 */
export default function LazyCover({src, ratio, eager = false}: Props) {
  const box = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(eager);

  useEffect(() => {
    if (near || !box.current) return;
    const observer = new IntersectionObserver(
      ([entry]) => entry.isIntersecting && setNear(true),
      {rootMargin: '400px 0px'}
    );
    observer.observe(box.current);
    return () => observer.disconnect();
  }, [near]);

  return (
    <div
      ref={box}
      className="project-card__cover"
      style={ratio ? {aspectRatio: ratio} : undefined}
      data-eager={eager || undefined}
    >
      {near &&
        (src.endsWith('.mp4') ? (
          <LoopVideo
            src={src}
            poster={src.replace(/\.mp4$/, '.webp')}
            className="absolute inset-0 w-full h-full object-cover"
          />
        ) : (
          <Image
            src={src}
            alt=""
            fill
            unoptimized
            loading="eager"
            className="object-cover"
            sizes="(max-width: 768px) 100vw, 50vw"
          />
        ))}
    </div>
  );
}
