"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export function NavLink({ href, label }: { href: string; label: string }) {
  const pathname = usePathname() ?? "";
  const active = pathname === href || pathname.startsWith(href) || pathname + "/" === href;
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={`rounded-full px-3 py-2 text-sm transition-colors ${active ? "text-accent" : "text-muted hover:text-fg"}`}
    >
      {label}
    </Link>
  );
}
