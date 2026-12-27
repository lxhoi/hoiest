import type {ImageMedia} from '@/lib/media';

interface Props {
  image: ImageMedia;
  alt: string;
  sizes: string;
  /** Load straight away and ahead of other images. */
  priority?: boolean;
  className?: string;
}

/** Image that lets the browser pick the copy that fits the screen. The copies come from scripts/media.mjs. */
export default function Picture({image, alt, sizes, priority = false, className}: Props) {
  return (
    // next/image would resize again on request, with a delay and a monthly limit.
    // eslint-disable-next-line @next/next/no-img-element
    <img
      alt={alt}
      width={image.width}
      height={image.height}
      loading={priority ? 'eager' : 'lazy'}
      fetchPriority={priority ? 'high' : undefined}
      decoding="async"
      sizes={sizes}
      srcSet={image.srcSet}
      src={image.src}
      className={className}
    />
  );
}
