"use client";

import { useCallback, useEffect, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import type { PublicGallery } from "@/lib/gallery-auth";
import { Icon } from "@/components/Icon";

type Comment = { text: string; name: string; at: string };
type State = "loading" | "locked" | "open" | "unconfigured";

function idFromUrl() {
  const m = location.pathname.match(/\/client\/([a-z0-9-]+)\/?$/);
  return (m?.[1] ?? new URLSearchParams(location.search).get("g") ?? "").toLowerCase();
}

const fetchGallery = (gid: string) =>
  gid ? fetch(`/api/gallery/${encodeURIComponent(gid)}`, { credentials: "same-origin" }).catch(() => null) : Promise.resolve(null);

export function ClientGallery() {
  const t = useTranslations("gallery");
  const locale = useLocale();
  const [state, setState] = useState<State>("loading");
  const [id, setId] = useState(() => (typeof window === "undefined" ? "" : idFromUrl()));
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [gallery, setGallery] = useState<PublicGallery | null>(null);
  const [comments, setComments] = useState<Comment[]>([]);
  const [comment, setComment] = useState("");

  const apply = useCallback(async (res: Response | null) => {
    if (res?.status === 503) return setState("unconfigured");
    if (!res?.ok) return setState("locked");
    const data = (await res.json()) as { gallery: PublicGallery; comments: Comment[] };
    setGallery(data.gallery);
    setComments(data.comments);
    setState("open");
  }, []);

  useEffect(() => {
    fetchGallery(idFromUrl()).then(apply);
  }, [apply]);

  async function login(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    const res = await fetch("/api/gallery-auth", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ gallery: id.trim().toLowerCase(), password }),
    }).catch(() => null);
    setBusy(false);
    if (res?.status === 429) return setError(t("rateLimited"));
    if (res?.status === 503) return setState("unconfigured");
    if (!res?.ok) return setError(t("wrong"));
    setPassword("");
    history.replaceState(null, "", `/${locale}/client/${id.trim().toLowerCase()}/`);
    apply(await fetchGallery(id.trim().toLowerCase()));
  }

  async function lock() {
    await fetch("/api/gallery-auth", { method: "DELETE", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ gallery: id }) });
    setGallery(null);
    setState("locked");
  }

  async function send(e: React.FormEvent) {
    e.preventDefault();
    if (comment.trim().length < 2) return;
    const res = await fetch(`/api/gallery/${id}/comments`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text: comment, name: gallery?.client ?? "" }),
    });
    if (res.ok) {
      setComments(((await res.json()) as { comments: Comment[] }).comments);
      setComment("");
    }
  }

  if (state === "loading") return <p className="text-muted">…</p>;
  if (state === "unconfigured") return <p className="card p-6 text-muted">{t("notConfigured")}</p>;

  if (state === "locked" || !gallery) {
    return (
      <form onSubmit={login} className="card mx-auto max-w-md space-y-5 p-7">
        <span className="flex h-12 w-12 items-center justify-center rounded-full bg-accent/15 text-accent">
          <Icon name="lock" />
        </span>
        <p className="text-sm text-muted">{t("intro")}</p>
        <div>
          <label htmlFor="g-id" className="label">
            {t("galleryId")}
          </label>
          <input id="g-id" className="field" dir="ltr" autoCapitalize="none" autoComplete="username" value={id} onChange={(e) => setId(e.target.value)} required />
        </div>
        <div>
          <label htmlFor="g-pw" className="label">
            {t("password")}
          </label>
          <input id="g-pw" type="password" className="field" dir="ltr" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} required />
        </div>
        {error && (
          <p role="alert" className="text-sm text-danger">
            {error}
          </p>
        )}
        <button type="submit" className="btn-primary w-full" disabled={busy}>
          {t("open")}
        </button>
      </form>
    );
  }

  const fmt = new Intl.DateTimeFormat(locale === "ar" ? "ar-LY-u-nu-latn" : "en-GB", { dateStyle: "medium", timeStyle: "short" });

  return (
    <div>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-2xl sm:text-3xl">{gallery.title}</h2>
          {gallery.expires && <p className="mt-1 text-sm text-muted">{t("expires", { date: gallery.expires })}</p>}
          {gallery.message && <p className="mt-3 max-w-2xl text-muted">{gallery.message}</p>}
        </div>
        <div className="flex flex-wrap gap-2">
          {gallery.zip && (
            <a href={gallery.zip} className="btn-primary" download>
              <Icon name="download" size={18} /> {t("downloadAll")}
            </a>
          )}
          <button type="button" className="btn-ghost" onClick={lock}>
            <Icon name="lock" size={16} /> {t("logout")}
          </button>
        </div>
      </div>

      <ul className="mt-10 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        {gallery.items.map((it, i) => (
          <li key={it.full} className="card overflow-hidden">
            <a href={it.full} target="_blank" rel="noopener noreferrer" className="relative block aspect-square bg-surface-2">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={it.thumb} alt={it.name} loading={i < 8 ? "eager" : "lazy"} className="h-full w-full object-cover" />
              {it.type === "video" && (
                <span className="absolute inset-0 flex items-center justify-center">
                  <span className="flex h-11 w-11 items-center justify-center rounded-full bg-fg/90 text-bg">
                    <Icon name="play" size={18} />
                  </span>
                </span>
              )}
            </a>
            <div className="flex items-center justify-between gap-2 p-3 text-xs">
              <span className="truncate text-muted" dir="ltr">
                {i + 1}. {it.name}
              </span>
              <a href={it.download ?? it.full} download className="inline-flex shrink-0 items-center gap-1 text-accent" aria-label={`${t("download")} ${it.name}`}>
                <Icon name="download" size={16} />
              </a>
            </div>
          </li>
        ))}
      </ul>

      <section className="mt-14 max-w-2xl" aria-labelledby="comments-h">
        <h3 id="comments-h" className="text-xl">
          {t("comments")}
        </h3>
        <ul className="mt-4 space-y-3">
          {comments.length === 0 && <li className="text-sm text-muted">{t("noComments")}</li>}
          {comments.map((c) => (
            <li key={c.at} className="card p-4 text-sm">
              <p>{c.text}</p>
              <p className="mt-2 text-xs text-muted">
                {c.name && `${c.name} · `}
                {fmt.format(new Date(c.at))}
              </p>
            </li>
          ))}
        </ul>
        <form onSubmit={send} className="mt-5 flex flex-col gap-3">
          <label htmlFor="g-comment" className="sr-only">
            {t("comments")}
          </label>
          <textarea id="g-comment" rows={3} maxLength={1000} className="field" placeholder={t("commentPlaceholder")} value={comment} onChange={(e) => setComment(e.target.value)} />
          <button type="submit" className="btn-ghost self-start">
            {t("send")}
          </button>
        </form>
      </section>
    </div>
  );
}
