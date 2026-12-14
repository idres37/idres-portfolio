import Link from "next/link";
import { SplitWords } from "./SplitWords";
import { Icon } from "./Icon";

export function SectionHeading({
  eyebrow,
  title,
  intro,
  action,
  id,
  as: As = "h2",
}: {
  eyebrow?: string;
  title: string;
  intro?: string;
  action?: { href: string; label: string };
  id?: string;
  as?: "h1" | "h2";
}) {
  return (
    <div className="reveal mb-10 flex flex-col gap-4 sm:mb-14 sm:flex-row sm:items-end sm:justify-between">
      <div className="max-w-2xl">
        {eyebrow && <p className="eyebrow mb-3">{eyebrow}</p>}
        <As id={id} className={As === "h1" ? "h-display" : "h-section"}>
          <SplitWords text={title} />
        </As>
        {intro && <p className="mt-4 text-muted">{intro}</p>}
      </div>
      {action && (
        <Link href={action.href} className="link-accent inline-flex shrink-0 items-center gap-2 text-sm">
          {action.label} <Icon name="arrow" size={16} className="nudge rtl:-scale-x-100" />
        </Link>
      )}
    </div>
  );
}

export function PlaceholderNote({ show, text }: { show?: boolean; text: string }) {
  if (!show) return null;
  return (
    <p className="mb-6 inline-flex items-center gap-2 rounded-full border border-dashed border-accent/50 px-3 py-1 text-xs text-accent">
      ⚑ {text}
    </p>
  );
}
