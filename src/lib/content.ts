import "server-only";
import fs from "node:fs";
import path from "node:path";
import { z } from "zod";
import {
  aboutSchema,
  clientSchema,
  faqSchema,
  gearSchema,
  industrySchema,
  instagramPostSchema,
  journalSchema,
  packageSchema,
  processStepSchema,
  projectFileSchema,
  serviceSchema,
  testimonialSchema,
  videoSchema,
  type Category,
  type Industry,
  type Project,
} from "./schemas";
import type { Locale } from "@/i18n/routing";

const CONTENT_DIR = path.join(process.cwd(), "content");

function readJson(rel: string): unknown {
  const file = path.join(CONTENT_DIR, rel);
  return JSON.parse(fs.readFileSync(file, "utf8"));
}

/** Parse + give a readable error pointing at the file and field. */
function parse<T extends z.ZodType>(schema: T, data: unknown, file: string): z.infer<T> {
  const res = schema.safeParse(data);
  if (!res.success) {
    const issues = res.error.issues.map((i) => `  • ${i.path.join(".") || "(root)"}: ${i.message}`).join("\n");
    throw new Error(`Invalid content in content/${file}:\n${issues}`);
  }
  return res.data;
}

const cache = new Map<string, unknown>();
function memo<T>(key: string, fn: () => T): T {
  if (process.env.NODE_ENV === "production" && cache.has(key)) return cache.get(key) as T;
  const v = fn();
  cache.set(key, v);
  return v;
}

/* ───────────── Projects ───────────── */

function loadProjectFiles() {
  return memo("projects", () => {
    const dir = path.join(CONTENT_DIR, "projects");
    return fs
      .readdirSync(dir)
      .filter((f) => f.endsWith(".json"))
      .map((f) => {
        const slug = f.replace(/\.json$/, "");
        const data = parse(projectFileSchema, readJson(`projects/${f}`), `projects/${f}`);
        return { slug, data };
      })
      .sort((a, b) => a.data.order - b.data.order || b.data.year - a.data.year);
  });
}

export function getProjects(locale: Locale): Project[] {
  return loadProjectFiles().map(({ slug, data }) => {
    const { ar, en, ...shared } = data;
    return { slug, ...shared, ...(locale === "ar" ? ar : en) };
  });
}

export function getProject(locale: Locale, slug: string) {
  const all = getProjects(locale);
  const i = all.findIndex((p) => p.slug === slug);
  if (i === -1) return null;
  return {
    project: all[i],
    prev: all[(i - 1 + all.length) % all.length],
    next: all[(i + 1) % all.length],
  };
}

export function getProjectSlugs() {
  return loadProjectFiles().map((p) => p.slug);
}

export function getProjectsByCategory(locale: Locale, category: Category) {
  return getProjects(locale).filter((p) => p.category === category);
}

export function getProjectsByIndustry(locale: Locale, industry: Industry) {
  return getProjects(locale).filter((p) => p.industries.includes(industry));
}

/* ───────────── Site-wide content ───────────── */

export const getAbout = () => memo("about", () => parse(aboutSchema, readJson("about.json"), "about.json"));

export const getServicesContent = () =>
  memo("services", () =>
    parse(
      z.object({
        services: z.array(serviceSchema),
        packages: z.array(packageSchema),
        process: z.array(processStepSchema),
        faq: z.array(faqSchema),
      }),
      readJson("services.json"),
      "services.json",
    ),
  );

export const getTestimonialsContent = () =>
  memo("testimonials", () =>
    parse(
      z.object({ testimonials: z.array(testimonialSchema), clients: z.array(clientSchema) }),
      readJson("testimonials.json"),
      "testimonials.json",
    ),
  );

export const getIndustries = () =>
  memo("industries", () =>
    parse(z.object({ industries: z.array(industrySchema) }), readJson("industries.json"), "industries.json").industries,
  );

export const getGear = () =>
  memo("gear", () => parse(z.object({ gear: z.array(gearSchema) }), readJson("gear.json"), "gear.json").gear);

export const reelSchema = z.object({
  title: z.object({ ar: z.string(), en: z.string() }),
  poster: z.string(),
  views: z.number().optional(),
  video: videoSchema,
});
export type Reel = z.infer<typeof reelSchema>;

export const getSocial = () =>
  memo("social", () =>
    parse(
      z.object({ instagram: z.array(instagramPostSchema), reels: z.array(reelSchema) }),
      readJson("social.json"),
      "social.json",
    ),
  );

/* ───────────── Journal ───────────── */

export function getJournal(locale: Locale) {
  return memo(`journal`, () => {
    const dir = path.join(CONTENT_DIR, "journal");
    if (!fs.existsSync(dir)) return [];
    return fs
      .readdirSync(dir)
      .filter((f) => f.endsWith(".json"))
      .map((f) => ({ slug: f.replace(/\.json$/, ""), data: parse(journalSchema, readJson(`journal/${f}`), `journal/${f}`) }));
  })
    .map(({ slug, data }) => {
      const { ar, en, ...shared } = data;
      return { slug, ...shared, ...(locale === "ar" ? ar : en) };
    })
    .sort((a, b) => b.date.localeCompare(a.date));
}

export function getPost(locale: Locale, slug: string) {
  return getJournal(locale).find((p) => p.slug === slug) ?? null;
}

/** Validate every content file — used by `npm run content:check` and tests. */
export function validateAllContent() {
  loadProjectFiles();
  getAbout();
  getServicesContent();
  getTestimonialsContent();
  getIndustries();
  getGear();
  getSocial();
  getJournal("ar");
  return true;
}
