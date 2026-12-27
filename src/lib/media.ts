import 'server-only';
import manifest from '@/data/media.json';

/** Written by scripts/media.mjs. Only images have a size and sources, smallest first. */
interface Entry {
  version: string;
  width?: number;
  height?: number;
  sources?: [width: number, url: string][];
}

export interface ImageMedia {
  type: 'image';
  src: string;
  srcSet?: string;
  width?: number;
  height?: number;
}

export interface VideoMedia {
  type: 'video';
  /** Full quality, for fullscreen and the lightbox. */
  src: string;
  /** Lighter file for the page. The same as src when there is no -preview.mp4. */
  preview: string;
  poster: string;
}

export type Media = ImageMedia | VideoMedia;

const entries = manifest as unknown as Record<string, Entry | undefined>;

/** Wide enough for a poster, which cannot have a srcset. */
const POSTER_WIDTH = 1600;

const versioned = (file: string) => {
  const entry = entries[file];
  return entry ? `${file}?v=${entry.version}` : file;
};

function posterOf(video: string) {
  const base = video.replace(/\.mp4$/, '');
  const file = [`${base}-poster.jpg`, `${base}.webp`].find((f) => entries[f]);
  if (!file) return '';
  const sources = entries[file]?.sources ?? [];
  return (sources.find(([width]) => width >= POSTER_WIDTH) ?? sources.at(-1))?.[1] ?? versioned(file);
}

/** URLs for a file in public/projects, such as /projects/sason/01.webp. */
export function getMedia(file: string): Media {
  if (file.endsWith('.mp4')) {
    const preview = file.replace(/\.mp4$/, '-preview.mp4');
    return {
      type: 'video',
      src: versioned(file),
      preview: versioned(entries[preview] ? preview : file),
      poster: posterOf(file),
    };
  }

  const entry = entries[file];
  if (!entry?.sources?.length) return {type: 'image', src: versioned(file)};
  return {
    type: 'image',
    src: entry.sources.at(-1)![1],
    srcSet: entry.sources.map(([width, url]) => `${url} ${width}w`).join(', '),
    width: entry.width,
    height: entry.height,
  };
}
