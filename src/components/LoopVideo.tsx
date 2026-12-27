'use client';

import {useRef} from 'react';
import {useAutoplay} from '@/lib/useAutoplay';

interface Props {
  src: string;
  /** Still of the first frame, shown until the video plays. */
  poster: string;
  /** Leave out when the video is decorative. */
  label?: string;
  width?: number;
  height?: number;
  className?: string;
}

/** Silent looping video that starts by itself and pauses while off screen. */
export default function LoopVideo({src, poster, label, width, height, className}: Props) {
  const ref = useRef<HTMLVideoElement>(null);

  useAutoplay(ref);

  return (
    <video
      ref={ref}
      src={src}
      poster={poster}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      width={width}
      height={height}
      muted
      loop
      playsInline
      preload="none"
      className={className}
    />
  );
}
