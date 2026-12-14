import { socialLinks } from "@/lib/social";
import { Icon } from "./Icon";

/**
 * Social profile icons. Only profiles with a real URL are shown (dashboard → Settings → Social links).
 * size "sm" = the slim top bar; "md" = footer / menu.
 */
export function SocialLinks({ className = "", size = "md", label }: { className?: string; size?: "sm" | "md"; label?: string }) {
  const links = socialLinks();
  if (!links.length) return null;
  const box = size === "sm" ? "h-8 w-8" : "h-11 w-11 border border-line";
  return (
    <ul className={`flex items-center gap-1.5 ${className}`} aria-label={label}>
      {links.map((l, i) => (
        <li key={l.key} className="social-item" style={{ ["--i" as string]: i }}>
          <a
            href={l.href}
            target="_blank"
            rel="noopener noreferrer me"
            aria-label={l.label}
            title={l.label}
            className={`social-link inline-flex items-center justify-center rounded-full text-muted hover:text-fg ${box}`}
          >
            <Icon name={l.key} size={size === "sm" ? 17 : 20} />
          </a>
        </li>
      ))}
    </ul>
  );
}
