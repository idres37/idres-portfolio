import { z } from "zod";

/**
 * Typed content schemas. Every JSON file in /content is validated
 * against these at build time — a typo fails the build with a clear message
 * instead of producing a broken page.
 */

export const categories = ["photography", "video", "reels", "branding", "design"] as const;
export type Category = (typeof categories)[number];

export const industries = ["restaurants", "clinics", "real-estate", "events", "brands"] as const;
export type Industry = (typeof industries)[number];

const imagePath = z
  .string()
  .refine((s) => s.startsWith("/") || s.startsWith("https://"), "image must be an absolute path (/uploads/…) or https URL");

export const imageSchema = z.object({
  src: imagePath,
  alt: z.string().min(1, "alt text is required for accessibility"),
  caption: z.string().optional(),
});

export const videoSchema = z.object({
  provider: z.enum(["youtube", "vimeo", "file"]),
  /** YouTube/Vimeo id, or full https URL for provider=file */
  id: z.string().min(1),
  vertical: z.boolean().default(false),
  poster: imagePath.optional(),
  /** WebVTT captions file (provider=file) */
  captions: z.string().optional(),
  chapters: z.array(z.object({ time: z.number().min(0), label: z.string() })).default([]),
});

export const metricSchema = z.object({
  label: z.string(),
  value: z.number(),
  prefix: z.string().optional(),
  suffix: z.string().optional(),
});

export const beforeAfterSchema = z.object({
  before: imagePath,
  after: imagePath,
  label: z.string(),
});

export const projectLocaleSchema = z.object({
  title: z.string().min(1),
  summary: z.string().min(1),
  client: z.string(),
  role: z.string(),
  brief: z.string(),
  process: z.string(),
  result: z.string(),
  whatIDid: z.array(z.string()).default([]),
  coverAlt: z.string().min(1),
  metrics: z.array(metricSchema).default([]),
  gallery: z.array(imageSchema).default([]),
  beforeAfter: z.array(beforeAfterSchema).default([]),
});

export const projectFileSchema = z.object({
  placeholder: z.boolean().default(false),
  year: z.number().int().min(2015).max(2100),
  category: z.enum(categories),
  industries: z.array(z.enum(industries)).default([]),
  featured: z.boolean().default(false),
  order: z.number().default(100),
  cover: imagePath,
  /** short muted MP4 (3–6s) for hover preview in grids */
  previewVideo: z.string().optional(),
  tools: z.array(z.string()).default([]),
  video: videoSchema.optional(),
  ar: projectLocaleSchema,
  en: projectLocaleSchema,
});

export type ProjectFile = z.infer<typeof projectFileSchema>;
export type Project = Omit<ProjectFile, "ar" | "en"> &
  z.infer<typeof projectLocaleSchema> & { slug: string };

const loc = z.object({ ar: z.string(), en: z.string() });
const locList = z.object({ ar: z.array(z.string()), en: z.array(z.string()) });

export const testimonialSchema = z.object({
  name: z.string(),
  role: loc,
  quote: loc,
  /** optional YouTube id or vertical MP4 URL */
  video: videoSchema.optional(),
  avatar: imagePath.optional(),
  placeholder: z.boolean().default(false),
});

export const clientSchema = z.object({
  name: z.string(),
  logo: imagePath,
  url: z.string().optional(),
});

export const packageSchema = z.object({
  id: z.string(),
  service: z.enum(["photography", "video", "editing", "reels", "branding"]),
  name: loc,
  price: loc,
  description: loc,
  includes: locList,
  highlight: z.boolean().default(false),
});

export const serviceSchema = z.object({
  id: z.enum(["photography", "video", "editing", "reels", "branding"]),
  title: loc,
  description: loc,
  icon: z.string(),
});

export const industrySchema = z.object({
  id: z.enum(industries),
  title: loc,
  headline: loc,
  pitch: loc,
  points: locList,
  seoTitle: loc,
  seoDescription: loc,
  keywords: locList,
  cover: imagePath,
});

export const faqSchema = z.object({ q: loc, a: loc });
export const processStepSchema = z.object({ title: loc, body: loc, duration: loc });

export const gearSchema = z.object({
  name: z.string(),
  type: loc,
  image: imagePath,
  why: loc,
  specs: z.array(z.object({ label: loc, value: z.string() })),
});

export const instagramPostSchema = z.object({
  image: imagePath,
  alt: loc,
  url: z.string().url(),
  kind: z.enum(["post", "reel"]).default("post"),
});

export const journalSchema = z.object({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  cover: imagePath,
  tags: z.array(z.string()).default([]),
  bts: z.boolean().default(false),
  placeholder: z.boolean().default(false),
  ar: z.object({ title: z.string(), excerpt: z.string(), body: z.string(), coverAlt: z.string() }),
  en: z.object({ title: z.string(), excerpt: z.string(), body: z.string(), coverAlt: z.string() }),
});

export const timelineSchema = z.object({ year: z.string(), title: loc, body: loc });

export const aboutSchema = z.object({
  portrait: imagePath,
  portraitAlt: loc,
  story: loc,
  timeline: z.array(timelineSchema),
  skills: locList,
  tools: z.array(z.object({ name: z.string(), level: loc })),
  /** "Where I've worked" on the About page (optional). */
  experience: z
    .object({
      organizations: z.array(z.string()),
      companies: z.array(z.object({ name: loc, role: loc, years: z.string().optional() })),
      events: locList,
    })
    .optional(),
  hire: z.object({
    headline: loc,
    summary: loc,
    results: locList,
    roles: locList,
    languages: locList,
  }),
});

export type Testimonial = z.infer<typeof testimonialSchema>;
export type Client = z.infer<typeof clientSchema>;
export type Package = z.infer<typeof packageSchema>;
export type Service = z.infer<typeof serviceSchema>;
export type IndustryPage = z.infer<typeof industrySchema>;
export type Faq = z.infer<typeof faqSchema>;
export type ProcessStep = z.infer<typeof processStepSchema>;
export type Gear = z.infer<typeof gearSchema>;
export type InstagramPost = z.infer<typeof instagramPostSchema>;
export type JournalFile = z.infer<typeof journalSchema>;
export type About = z.infer<typeof aboutSchema>;
export type Video = z.infer<typeof videoSchema>;
