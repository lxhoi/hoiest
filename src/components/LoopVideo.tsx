'use client';

import {useEffect, useRef} from 'react';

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

/**
 * Silent looping video that starts by itself and pauses while off screen. It is started from
 * code, not autoPlay, which would also download the copy in the project page's hidden layout.
 */
export default function LoopVideo({src, poster, label, width, height, className}: Props) {
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    let visible = false;
    // Browsers can refuse to autoplay, for example in low power mode or a background tab.
    const play = () => {
      if (visible && video.paused) video.play().catch(() => {});
    };
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) play();
      else video.pause();
    });
    observer.observe(video);
    // So try again when the tab comes back and on the visitor's first press.
    document.addEventListener('visibilitychange', play);
    window.addEventListener('pointerdown', play);
    return () => {
      observer.disconnect();
      document.removeEventListener('visibilitychange', play);
      window.removeEventListener('pointerdown', play);
    };
  }, []);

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
