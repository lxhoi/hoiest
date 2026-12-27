import {useEffect, type RefObject} from 'react';

/**
 * Plays a video by itself while it is on screen and pauses it off screen. It is started from
 * code, not autoPlay, which would also download the copy in the project page's hidden layout.
 * While `held.current` is true, as after the visitor pauses it, the video is left alone.
 */
export function useAutoplay(ref: RefObject<HTMLVideoElement | null>, held?: RefObject<boolean>) {
  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    let visible = false;
    // Browsers can refuse to autoplay, for example in low power mode or a background tab.
    const play = () => {
      if (visible && !held?.current && video.paused) video.play().catch(() => {});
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
  }, [ref, held]);
}
