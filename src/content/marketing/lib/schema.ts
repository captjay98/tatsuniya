// MKT 1.1. Zod schemas for config/marketing.json and config/trailer.json (design.md "Data models").
import { z } from "zod";
import { isLabel } from "../labels";

const posInt = z.number().int().positive();

export const marketingConfigSchema = z
  .object({
    // "https://<set by the owner>" until the owner picks the host (no invented origin).
    origin: z.string().regex(/^https:\/\/(?:\S+|<set by the owner>)$/),
    budgets: z
      .object({
        homeJsGzipBytes: posInt,
        otherJsGzipBytes: posInt,
        heroPosterBytes: posInt,
        imageBytes: posInt,
        homeHtmlBytes: posInt,
        lcpMs: posInt,
        cls: z.number().positive().max(1),
        longTaskMs: posInt,
      })
      .strict(),
    contact: z.string().email().nullable(),
    heroTale: z.string().regex(/^[a-z0-9-]+$/),
    // The hero is the first thing a visitor meets: it never goes above Night (design.md "Hero").
    heroMaxLevel: z.enum(["gentle", "night"]),
  })
  .strict();

export type MarketingConfig = z.infer<typeof marketingConfigSchema>;

export const originIsSet = (c: Pick<MarketingConfig, "origin">): boolean => !/[<>]/.test(c.origin);

const shotSchema = z
  .object({
    id: z.string().regex(/^s\d+$/),
    at: z.number().nonnegative(),
    dur: z.number().positive(),
    plate: z.string().nullable(),
    sound: z.array(z.string().min(1)),
    vo: z.string().nullable(),
    caption: z.string().nullable(),
    // MKT 5.1/5.2: what the picture shows. All optional; a name must resolve to a file (scripts/tests/trailer-assets.test.mjs).
    creature: z.string().nullable().optional(),
    capture: z.string().nullable().optional(),
    feature: z.string().nullable().optional(),
    clip: z.object({ tale: z.string().min(1), bytes: z.number().int().nonnegative() }).strict().nullable().optional(),
  })
  .strict();

const hausaLineSchema = z
  .object({
    id: z.string().min(1),
    shot: z.string(),
    text: z.string().min(1),
    lang: z.literal("ha"),
    earCheck: z.enum(["pending", "done"]),
  })
  .strict();

export const trailerConfigSchema = z
  .object({
    targetSeconds: z.number().positive(),
    minSeconds: z.number().positive(),
    maxSeconds: z.number().positive(),
    voice: z.object({ role: z.literal("narrator-male"), id: z.string().min(1), lang: z.literal("en") }).strict(),
    shots: z.array(shotSchema).min(1),
    hausaLines: z.array(hausaLineSchema),
    picture: z.literal("plates-and-frames"),
    clipBudgetPerTaleBytes: posInt,
    // The end card of shot 9: name, the one plain line, and honest labels that must be in the closed list.
    endCard: z
      .object({
        title: z.string().min(1),
        line: z.string().min(1),
        labels: z.array(z.string().refine(isLabel, "label not in the closed list")).min(1),
      })
      .strict(),
  })
  .strict()
  .superRefine((t, ctx) => {
    if (!(t.minSeconds <= t.targetSeconds && t.targetSeconds <= t.maxSeconds)) {
      ctx.addIssue({ code: "custom", path: ["targetSeconds"], message: "target must lie within min and max" });
    }
    const ids = new Set<string>();
    let at = 0;
    t.shots.forEach((s, i) => {
      if (ids.has(s.id)) ctx.addIssue({ code: "custom", path: ["shots", i, "id"], message: "duplicate shot id" });
      ids.add(s.id);
      if (Math.abs(s.at - at) > 1e-6) ctx.addIssue({ code: "custom", path: ["shots", i, "at"], message: "shots must be contiguous" });
      at = s.at + s.dur;
    });
    if (Math.abs(at - t.targetSeconds) > 0.5) ctx.addIssue({ code: "custom", path: ["shots"], message: "shots must sum to the target within 0.5 s" });
    t.hausaLines.forEach((h, i) => {
      if (!ids.has(h.shot)) ctx.addIssue({ code: "custom", path: ["hausaLines", i, "shot"], message: "unknown shot" });
    });
  });

export type TrailerConfig = z.infer<typeof trailerConfigSchema>;
