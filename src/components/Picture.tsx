import manifest from "@/generated/images.json";

type Entry = { w: number; h: number; widths: number[]; base: string; blur: string };
const images = manifest as Record<string, Entry>;

type Props = {
  src: string;
  alt: string;
  /** e.g. "(min-width: 1024px) 33vw, 100vw" */
  sizes?: string;
  className?: string;
  imgClassName?: string;
  priority?: boolean;
  /** crop to fill parent (parent must have an aspect ratio / size) */
  fill?: boolean;
};

/**
 * Responsive <picture> with AVIF → WebP → JPEG, real width/height (no layout shift)
 * and a tiny blurred preview. Images come from scripts/optimize-images.mjs.
 */
export function Picture({ src, alt, sizes = "100vw", className, imgClassName, priority, fill }: Props) {
  const e = images[src];
  const fillCls = fill ? "absolute inset-0 h-full w-full object-cover" : "h-auto w-full";

  if (!e) {
    // External URL or unprocessed file — plain lazy image.
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={src}
        alt={alt}
        loading={priority ? "eager" : "lazy"}
        decoding="async"
        className={[fillCls, imgClassName].filter(Boolean).join(" ")}
      />
    );
  }

  const set = (ext: string) => e.widths.map((w) => `${e.base}-${w}.${ext} ${w}w`).join(", ");
  const fallback = `${e.base}-${e.widths[Math.min(1, e.widths.length - 1)]}.jpg`;

  return (
    <picture className={className}>
      <source type="image/avif" srcSet={set("avif")} sizes={sizes} />
      <source type="image/webp" srcSet={set("webp")} sizes={sizes} />
      <img
        src={fallback}
        srcSet={set("jpg")}
        sizes={sizes}
        width={e.w}
        height={e.h}
        alt={alt}
        loading={priority ? "eager" : "lazy"}
        fetchPriority={priority ? "high" : "auto"}
        decoding="async"
        style={{ backgroundImage: `url(${e.blur})`, backgroundSize: "cover", backgroundPosition: "center" }}
        className={[fillCls, imgClassName].filter(Boolean).join(" ")}
      />
    </picture>
  );
}

export function imageSize(src: string) {
  const e = images[src];
  return e ? { width: e.w, height: e.h } : null;
}

/** Largest JPEG variant URL — for OG images, JSON-LD, PDF. */
export function imageUrl(src: string, preferWidth = 1600) {
  const e = images[src];
  if (!e) return src;
  const w = e.widths.filter((x) => x <= preferWidth).pop() ?? e.widths[0];
  return `${e.base}-${w}.jpg`;
}
