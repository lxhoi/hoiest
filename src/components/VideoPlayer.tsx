'use client';

import {useEffect, useRef, useState} from 'react';
import {useTranslations} from 'next-intl';
import {Maximize, Minimize, Pause, Play, Volume2, VolumeX} from 'lucide-react';
import {useAutoplay} from '@/lib/useAutoplay';

interface Props {
  src: string;
  /** Sharper file to switch to in fullscreen. */
  fullSrc?: string;
  poster: string;
  label: string;
  /** Whether the file has sound, and so needs a sound button. */
  sound?: boolean;
  /** Start with the sound on. Only works right after a press. */
  startWithSound?: boolean;
  /** Keep still, for example while something covers the player. */
  suspended?: boolean;
  className?: string;
}

/** How long the controls stay after the pointer stops moving. */
const IDLE_MS = 2000;

type IPhoneVideo = HTMLVideoElement & {webkitEnterFullscreen?: () => void};

const showProgress = (video: HTMLVideoElement | null, input: HTMLInputElement | null) => {
  if (!video?.duration || !input) return;
  const done = video.currentTime / video.duration;
  input.value = String(done);
  input.style.setProperty('--done', `${done * 100}%`);
};

/** Looping video that starts by itself, with one thin row of controls. */
export default function VideoPlayer({
  src,
  fullSrc,
  poster,
  label,
  sound = false,
  startWithSound = false,
  suspended = false,
  className = '',
}: Props) {
  const t = useTranslations('player');
  const box = useRef<HTMLDivElement>(null);
  const ref = useRef<HTMLVideoElement>(null);
  const seek = useRef<HTMLInputElement>(null);
  const idle = useRef<ReturnType<typeof setTimeout>>(undefined);
  /** The visitor paused it, so it must not start again by itself. */
  const held = useRef(false);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(!startWithSound);
  const [fullscreen, setFullscreen] = useState(false);
  const [active, setActive] = useState(false);

  useAutoplay(ref, held);

  useEffect(() => {
    const video = ref.current;
    if (!video || !suspended || video.paused) return;
    held.current = true;
    video.pause();
    return () => {
      held.current = false;
      video.play().catch(() => {});
    };
  }, [suspended]);

  // timeupdate only fires about four times a second, too coarse for a smooth line.
  useEffect(() => {
    if (!playing) return;
    let frame = 0;
    const draw = () => {
      showProgress(ref.current, seek.current);
      frame = requestAnimationFrame(draw);
    };
    draw();
    return () => cancelAnimationFrame(frame);
  }, [playing]);

  useEffect(() => {
    const onChange = () => setFullscreen(!!box.current && document.fullscreenElement === box.current);
    document.addEventListener('fullscreenchange', onChange);
    return () => {
      document.removeEventListener('fullscreenchange', onChange);
      clearTimeout(idle.current);
    };
  }, []);

  const togglePlay = () => {
    const video = ref.current;
    if (!video) return;
    held.current = !video.paused;
    if (video.paused) video.play().catch(() => {});
    else video.pause();
  };

  const toggleSound = () => {
    if (ref.current) ref.current.muted = !ref.current.muted;
  };

  const onSeek = (e: React.FormEvent<HTMLInputElement>) => {
    const video = ref.current;
    if (!video?.duration) return;
    video.currentTime = Number(e.currentTarget.value) * video.duration;
    showProgress(video, seek.current);
  };

  const toggleFullscreen = async () => {
    const video = ref.current as IPhoneVideo | null;
    if (!video || !box.current) return;
    if (document.fullscreenElement) return document.exitFullscreen();
    // iPhones only allow fullscreen on the video itself, in the system player.
    if (!box.current.requestFullscreen) return video.webkitEnterFullscreen?.();
    try {
      await box.current.requestFullscreen();
    } catch {
      return;
    }
    if (!fullSrc || video.src.endsWith(fullSrc)) return;
    const {currentTime, paused} = video;
    video.poster = '';
    video.src = fullSrc;
    video.currentTime = currentTime;
    if (!paused) video.play().catch(() => {});
  };

  const wake = (e: React.PointerEvent) => {
    if (e.pointerType !== 'mouse') return;
    setActive(true);
    clearTimeout(idle.current);
    idle.current = setTimeout(() => setActive(false), IDLE_MS);
  };

  return (
    <div
      ref={box}
      className={`player ${className}`}
      data-show={active || !playing || undefined}
      onPointerMove={wake}
      onPointerLeave={() => setActive(false)}
      // The autoplay retry on any press would undo a press on play or pause.
      onPointerDown={(e) => e.stopPropagation()}
    >
      <video
        ref={ref}
        src={src}
        poster={poster}
        aria-label={label}
        width={1920}
        height={1080}
        muted={muted}
        loop
        playsInline
        preload="none"
        onClick={togglePlay}
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onVolumeChange={(e) => setMuted(e.currentTarget.muted)}
      />
      <div className="player__bar">
        <button type="button" onClick={togglePlay} aria-label={playing ? t('pause') : t('play')}>
          {playing ? <Pause /> : <Play />}
        </button>
        <input
          ref={seek}
          type="range"
          min={0}
          max={1}
          step={0.01}
          defaultValue={0}
          aria-label={t('seek')}
          onInput={onSeek}
          // The lightbox uses the arrow keys to change image.
          onKeyDown={(e) => e.key.startsWith('Arrow') && e.stopPropagation()}
        />
        {sound && (
          <button type="button" onClick={toggleSound} aria-label={muted ? t('unmute') : t('mute')}>
            {muted ? <VolumeX /> : <Volume2 />}
          </button>
        )}
        <button
          type="button"
          onClick={toggleFullscreen}
          aria-label={fullscreen ? t('exit_fullscreen') : t('fullscreen')}
        >
          {fullscreen ? <Minimize /> : <Maximize />}
        </button>
      </div>
    </div>
  );
}
