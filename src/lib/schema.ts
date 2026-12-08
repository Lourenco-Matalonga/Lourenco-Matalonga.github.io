import { z } from 'zod';

/**
 * Single source of truth for project frontmatter.
 *
 * Lives outside `content.config.ts` (which depends on the `astro:content` virtual module)
 * so that unit tests can validate the real MDX frontmatter against the exact same schema.
 */

export const PROJECT_STATUSES = ['live', 'beta', 'in-progress', 'archive'] as const;
export const PROJECT_TIERS = ['flagship', 'standard', 'catalogue'] as const;
export const MODEL_IDS = ['rhyzlo', 'tascasguide'] as const;
export const TEXTURES = ['grid', 'azulejo', 'none'] as const;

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

export const themeSchema = z
  .object({
    scheme: z.enum(['light', 'dark']),
    bg: hexColor,
    surface: hexColor,
    fg: hexColor,
    muted: hexColor,
    accent: hexColor,
    accentFg: hexColor,
    border: hexColor,
    texture: z.enum(TEXTURES),
  })
  .strict();

export const metricSchema = z
  .object({
    label: z.string().min(1).max(32),
    value: z.string().min(1).max(16),
  })
  .strict();

export const projectSchema = z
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
    year: z.number().int().min(2000).max(2100),
    role: z.string().min(1).max(80),
    stack: z.array(z.string().min(1).max(32)).min(1).max(8),
    /** Real, numeric proof points rendered as a three-column bar. */
    metrics: z.array(metricSchema).max(3).default([]),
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

export type ProjectTheme = z.infer<typeof themeSchema>;
export type ProjectMetric = z.infer<typeof metricSchema>;
export type ProjectData = z.infer<typeof projectSchema>;
