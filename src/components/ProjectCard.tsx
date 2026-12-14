import Link from "next/link";
import type { Project } from "@/lib/schemas";
import type { Locale } from "@/i18n/routing";
import { lp } from "@/lib/paths";
import { Picture } from "./Picture";
import { HoverPreview } from "./client/HoverPreview";
import { TrackClick } from "./client/TrackClick";

export function ProjectCard({
  project,
  locale,
  categoryLabel,
  priority,
  sizes = "(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw",
  aspect = "aspect-[4/3]",
}: {
  project: Project;
  locale: Locale;
  categoryLabel: string;
  priority?: boolean;
  sizes?: string;
  aspect?: string;
}) {
  return (
    <TrackClick event="Project Click" props={{ project: project.slug, category: project.category }}>
      <Link href={lp(locale, `/work/${project.slug}`)} className="group block" data-category={project.category}>
        <div
          className={`zoom-media lift relative overflow-hidden rounded-(--radius-card) bg-surface ${aspect}`}
          data-cursor={locale === "ar" ? "شاهد" : "View"}
        >
          <Picture src={project.cover} alt={project.coverAlt} sizes={sizes} fill priority={priority} />
          {project.previewVideo && <HoverPreview src={project.previewVideo} />}
          <span className="absolute start-3 top-3 rounded-full bg-bg/70 px-3 py-1 text-xs text-fg backdrop-blur">
            {categoryLabel}
          </span>
        </div>
        <div className="mt-4 flex items-baseline justify-between gap-4">
          <h3 className="text-base transition-colors group-hover:text-accent sm:text-lg">{project.title}</h3>
          <span className="shrink-0 text-sm text-muted tabular-nums">{project.year}</span>
        </div>
        <p className="mt-1 line-clamp-2 text-sm text-muted">{project.summary}</p>
      </Link>
    </TrackClick>
  );
}
