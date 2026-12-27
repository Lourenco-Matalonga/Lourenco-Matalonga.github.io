import { z } from 'zod';

/**
 * Single source of truth for project frontmatter.
 *
 * Lives outside `content.config.ts` (which depends on the `astro:content` virtual module)
 * so that unit tests can validate the real MDX frontmatter against the exact same schema.
 */

export const PROJECT_STATUSES = ['live', 'beta', 'in-progress', 'archive'] as const;
export const PROJECT_TIERS = ['flagship', 'standard', 'catalogue'] as const;
export const MODEL_IDS = ['rhyzlo', 'tascasguide', 'lineage', 'atlantico'] as const;
export const TEXTURES = ['grid', 'azulejo', 'none'] as const;
/** schema.org application categories, as Google's SoftwareApplication docs list them. */
export const APP_CATEGORIES = [
  'FinanceApplication',
  'GameApplication',
  'ReferenceApplication',
  'TravelApplication',
  'UtilitiesApplication',
] as const;

export type ProjectStatus = (typeof PROJECT_STATUSES)[number];
export type ProjectTier = (typeof PROJECT_TIERS)[number];
export type ModelId = (typeof MODEL_IDS)[number];
export type Texture = (typeof TEXTURES)[number];

const hexColor = z
  .string()
  .regex(/^#[0-9A-Fa-f]{6}$/, 'Expected a 6-digit hex colour such as #1D3BB3');

const httpsUrl = z
  .string()
  .url()
  .refine((value) => value.startsWith('https://'), 'Links must use https://');

/**
 * The project's palette on the dark-first host. `accent` is the text-safe tint (links, icons,
 * eyebrows on `bg`/`surface`); `accentSolid` is the button fill and must clear 4.5:1 against
 * `accentFg`.
 */
export const nightSchema = z
  .object({
    bg: hexColor,
    surface: hexColor,
    fg: hexColor,
    muted: hexColor,
    accent: hexColor,
    accentSolid: hexColor,
    accentFg: hexColor,
    border: hexColor,
  })
  .strict();

export const themeSchema = z
  .object({
    /** The product's own (native) palette, used on the light host. */
    scheme: z.enum(['light', 'dark']),
    bg: hexColor,
    surface: hexColor,
    fg: hexColor,
    muted: hexColor,
    accent: hexColor,
    accentFg: hexColor,
    border: hexColor,
    texture: z.enum(TEXTURES),
    /** Ambient light colour: only ever used as a low-opacity glow, never as text or a fill. */
    aura: hexColor,
    /** Optional second light (e.g. TascasGuide's azulejo gold). */
    aura2: hexColor.optional(),
    night: nightSchema,
  })
  .strict();

/** Path from an MDX file to its capture, e.g. `../../assets/screenshots/rhyzlo-live.webp`. */
export const screenshotPathSchema = z
  .string()
  .regex(
    /^\.\.\/\.\.\/assets\/screenshots\/[\w-]+\.(webp|png|jpg|avif)$/,
    'Expected an image in src/assets/screenshots/',
  );

export const metricSchema = z
  .object({
    label: z.string().min(1).max(32),
    value: z.string().min(1).max(16),
  })
  .strict();

/**
 * `imageSchema` is what `screenshot.src` parses to: Astro's `image()` in `content.config.ts`
 * (which resolves the file and its real pixel dimensions), or the plain path in unit tests.
 */
export const createProjectSchema = <Image extends z.ZodTypeAny>(imageSchema: Image) =>
  z
    .object({
      title: z.string().min(1).max(60),
      subtitle: z.string().min(1).max(80).optional(),
      oneLiner: z.string().min(1).max(200),
      /** Short descriptor for the home page launch rail, e.g. `XRPL token risk engine`. */
      tagline: z.string().min(1).max(48).optional(),
      status: z.enum(PROJECT_STATUSES),
      tier: z.enum(PROJECT_TIERS),
      modelId: z.enum(MODEL_IDS).optional(),
      url: httpsUrl.optional(),
      domainLabel: z.string().min(1).max(60).optional(),
      repoUrl: httpsUrl.optional(),
      /** Marks the project as a web app in structured data; leave out for anything else. */
      appCategory: z.enum(APP_CATEGORIES).optional(),
      year: z.number().int().min(2000).max(2100),
      /** Date of the last real content change, quoted: `'2026-12-24'`. Feeds the sitemap. */
      updated: z.string().date(),
      role: z.string().min(1).max(80),
      /** Original creator when this is an open-source contribution rather than the owner's own project. */
      creator: z.string().min(1).max(80).optional(),
      stack: z.array(z.string().min(1).max(32)).min(1).max(8),
      /** Real, numeric proof points rendered as a three-column bar. */
      metrics: z.array(metricSchema).max(3).default([]),
      /** Up to three short, checkable promises, e.g. `No sign-up`. */
      highlights: z.array(z.string().min(1).max(26)).max(3).default([]),
      /** A real capture of the live product. */
      screenshot: z
        .object({
          src: imageSchema,
          alt: z.string().min(1).max(200),
          /** Human-readable capture date, e.g. `December 2026`. */
          captured: z.string().min(1).max(32),
        })
        .strict()
        .optional(),
      order: z.number().int().min(0),
      theme: themeSchema,
    })
    .strict()
    .superRefine((project, ctx) => {
      if (project.domainLabel && !project.url) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['domainLabel'],
          message: '`domainLabel` requires a `url` to point at.',
        });
      }
    });

/** The schema for raw frontmatter, where `screenshot.src` is still a path. */
export const projectSchema = createProjectSchema(screenshotPathSchema);

export type ProjectTheme = z.infer<typeof themeSchema>;
export type NightTheme = z.infer<typeof nightSchema>;
export type ProjectMetric = z.infer<typeof metricSchema>;
export type ProjectData = z.infer<typeof projectSchema>;
