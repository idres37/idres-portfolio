"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { useTranslations } from "next-intl";
import { Icon } from "@/components/Icon";

type Item = { href: string; label: string };

export function MobileMenu({ items, children }: { items: Item[]; children?: React.ReactNode }) {
  const t = useTranslations("nav");
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const dialog = useRef<HTMLDialogElement>(null);

  const [lastPath, setLastPath] = useState(pathname);
  if (pathname !== lastPath) {
    setLastPath(pathname);
    setOpen(false);
  }
  useEffect(() => {
    const d = dialog.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);

  return (
    <>
      <button
        type="button"
        className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-line md:hidden"
        aria-label={t("menu")}
        aria-expanded={open}
        aria-controls="mobile-menu"
        onClick={() => setOpen(true)}
      >
        <Icon name="menu" />
      </button>
      <dialog
        id="mobile-menu"
        ref={dialog}
        onClose={() => setOpen(false)}
        className="m-0 h-dvh max-h-none w-full max-w-none bg-bg p-0 text-fg"
      >
        <div className="container-x flex h-full flex-col py-5">
          <div className="flex justify-end">
            <button
              type="button"
              autoFocus
              className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-line"
              aria-label={t("close")}
              onClick={() => setOpen(false)}
            >
              <Icon name="close" />
            </button>
          </div>
          <nav aria-label={t("menu")} className="mt-8 flex flex-col">
            {items.map((it, i) => {
              const active = pathname?.startsWith(it.href);
              return (
                <a
                  key={it.href}
                  href={it.href}
                  aria-current={active ? "page" : undefined}
                  style={{ ["--i" as string]: i }}
                  className={`menu-link border-b border-line py-4 text-2xl ${active ? "text-accent" : ""}`}
                >
                  {it.label}
                </a>
              );
            })}
          </nav>
          <div className="mt-auto flex flex-wrap items-center gap-3 pb-6">{children}</div>
        </div>
      </dialog>
    </>
  );
}
