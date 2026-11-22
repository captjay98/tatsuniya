import { z } from "zod";

// Mirrors corpus/candidates.json (D22); tests/property/ServerInputPropertyTest.ts checks it against scripts/lib/catalogue.mjs.
export const TALE_SLUGS = [
  "auta-dodo", "gizo-greedy-birds", "lion-leopard", "dodo-magic-door", "water-of-ladi", "cheated-death", "baby-witch-town",
  "goat-hyena", "gizo-hyena-cubs", "gizo-lion",
] as const;

export const waitlistSchema = z
  .strictObject({
    email: z.email().max(254),
    tier: z.enum(["night-edition", "course-licence"]),
    institution: z.string().max(200).optional(),
  })
  .superRefine((v, ctx) => {
    if (v.tier === "course-licence" && !(v.institution && v.institution.trim().length > 0)) {
      ctx.addIssue({ code: "custom", path: ["institution"], message: "required for course-licence" });
    }
  });

export const mistakeReportSchema = z.strictObject({
  tale: z.enum(TALE_SLUGS),
  beat: z.number().int().min(1).max(500),
  sourcePage: z.string().max(60),
  type: z.enum(["spelling", "meaning", "audio", "hotspot", "content"]),
  note: z.string().min(1).max(1000).refine((s) => s.trim().length > 0, "empty"),
});

export type WaitlistInput = z.infer<typeof waitlistSchema>;
export type MistakeReportInput = z.infer<typeof mistakeReportSchema>;
