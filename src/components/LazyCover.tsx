'use client';

import {useEffect, useRef, useState} from 'react';
import type {Media} from '@/lib/media';
import LoopVideo from './LoopVideo';
import Picture from './Picture';

interface Props {
  cover: Media;
  /** CSS aspect ratio that overrides the one the grid gives the cover. */
  ratio?: string;
  /** Load straight away, for covers visible when the page opens. */
  eager?: boolean;
}

/**
 * Requests its image or video only when the cover is about to scroll into view. Browsers' own
 * lazy loading starts thousands of pixels early, and most covers are videos.
 */
export default function LazyCover({cover, ratio, eager = false}: Props) {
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
        (cover.type === 'video' ? (
          <LoopVideo
            src={cover.preview}
            poster={cover.poster}
            className="absolute inset-0 w-full h-full object-cover"
          />
        ) : (
          <Picture
            image={cover}
            alt=""
            priority
            className="absolute inset-0 w-full h-full object-cover"
            sizes="(min-width: 768px) 50vw, 90vw"
          />
        ))}
    </div>
  );
}
