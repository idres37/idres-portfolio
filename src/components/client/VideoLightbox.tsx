"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import type { Video } from "@/lib/schemas";
import { track } from "@/lib/analytics";
import { Icon } from "@/components/Icon";

function fmt(t: number) {
  const m = Math.floor(t / 60);
  const s = Math.floor(t % 60);
  return `${m}:${String(s).padStart(2, "0")}`;
}

function embedSrc(v: Video) {
  if (v.provider === "youtube")
    return `https://www.youtube-nocookie.com/embed/${v.id}?autoplay=1&rel=0&playsinline=1&enablejsapi=1&cc_load_policy=1&modestbranding=1`;
  if (v.provider === "vimeo") return `https://player.vimeo.com/video/${v.id}?autoplay=1&dnt=1&title=0&byline=0`;
  return v.id;
}

/**
 * Opens a video in a native <dialog>. Iframes/videos are only created on open,
 * so pages stay light. Supports chapters, captions (self-hosted .vtt) and a
 * phone-frame mockup for vertical 9:16 reels.
 */
export function VideoLightbox({
  video,
  title,
  children,
  className = "",
  triggerLabel,
  playIcon = true,
}: {
  video: Video;
  title: string;
  children: React.ReactNode;
  className?: string;
  triggerLabel?: string;
  playIcon?: boolean;
}) {
  const t = useTranslations("video");
  const tp = useTranslations("project");
  const dialog = useRef<HTMLDialogElement>(null);
  const frame = useRef<HTMLIFrameElement>(null);
  const media = useRef<HTMLVideoElement>(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const d = dialog.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);

  const seek = useCallback(
    (time: number) => {
      if (video.provider === "file" && media.current) {
        media.current.currentTime = time;
        media.current.play().catch(() => {});
        return;
      }
      const w = frame.current?.contentWindow;
      if (!w) return;
      if (video.provider === "youtube")
        w.postMessage(JSON.stringify({ event: "command", func: "seekTo", args: [time, true] }), "*");
      else w.postMessage(JSON.stringify({ method: "setCurrentTime", value: time }), "*");
    },
    [video.provider],
  );

  const vertical = video.vertical;

  return (
    <>
      <button
        type="button"
        className={`group relative block cursor-pointer text-start ${className}`}
        onClick={() => {
          setOpen(true);
          track("Video Play", { title });
        }}
        aria-label={triggerLabel ?? t("play", { title })}
        aria-haspopup="dialog"
      >
        {children}
        {playIcon && (
          <span className="pointer-events-none absolute inset-0 flex items-center justify-center">
            <span className="flex h-16 w-16 items-center justify-center rounded-full bg-fg/90 text-bg transition-transform duration-300 group-hover:scale-110">
              <Icon name="play" size={26} />
            </span>
          </span>
        )}
      </button>

      <dialog
        ref={dialog}
        onClose={() => setOpen(false)}
        onClick={(e) => e.target === dialog.current && setOpen(false)}
        aria-label={title}
        className="m-auto max-h-none max-w-none bg-transparent p-0 text-fg backdrop:bg-black/90 [&_button]:text-white"
      >
        {open && (
          <div className={`flex flex-col items-center gap-4 p-4 ${vertical ? "" : "w-[min(92vw,1200px)]"}`}>
            <div className="flex w-full items-center justify-between gap-4">
              <p className="truncate text-sm text-muted">{title}</p>
              <button
                type="button"
                onClick={() => setOpen(false)}
                autoFocus
                className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-line bg-bg"
                aria-label={t("close")}
              >
                <Icon name="close" />
              </button>
            </div>

            <div
              className={
                vertical
                  ? "relative aspect-[9/16] h-[min(78dvh,760px)] overflow-hidden rounded-[2.6rem] border-[10px] border-[#26262b] bg-black shadow-2xl"
                  : "relative aspect-video w-full overflow-hidden rounded-xl bg-black"
              }
            >
              {vertical && (
                <span className="absolute left-1/2 top-2 z-10 h-5 w-24 -translate-x-1/2 rounded-full bg-[#26262b]" aria-hidden="true" />
              )}
              {video.provider === "file" ? (
                <video
                  ref={media}
                  src={video.id}
                  poster={video.poster}
                  controls
                  autoPlay
                  playsInline
                  className="h-full w-full object-cover"
                >
                  {video.captions && <track kind="captions" src={video.captions} default label="Captions" />}
                </video>
              ) : (
                <iframe
                  ref={frame}
                  src={embedSrc(video)}
                  title={title}
                  allow="autoplay; fullscreen; picture-in-picture; encrypted-media"
                  allowFullScreen
                  className="absolute inset-0 h-full w-full"
                />
              )}
            </div>

            {video.chapters.length > 0 && (
              <nav aria-label={tp("chapters")} className="flex w-full flex-wrap justify-center gap-2">
                {video.chapters.map((c) => (
                  <button key={c.time} type="button" className="chip" onClick={() => seek(c.time)}>
                    <span className="me-2 tabular-nums text-accent" dir="ltr">
                      {fmt(c.time)}
                    </span>
                    {c.label}
                  </button>
                ))}
              </nav>
            )}
          </div>
        )}
      </dialog>
    </>
  );
}
