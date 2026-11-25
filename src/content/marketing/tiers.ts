// MKT 6.1 (MKT-R4.3, MKT-R7.1; MKT-P8). The three tiers, once. The home page and /pricing both print these sentences, so they cannot
// disagree. There is no price here and no checkout: a waitlist and an inquiry only.
import { SHELF_ENTRIES, landingFor } from "../../lib/shelf-data";

export const NOTHING_CHARGED = "Nothing is charged.";

// Review F-6: the Free card names the free tales, the readable ones and the Coming ones, from the catalogue (a tale is readable when
// the shelf gives it a reader link), so it never implies that a Coming tale can be read.
const freeLaunch = SHELF_ENTRIES.filter((e) => e.launch === "locked" && e.free);
const hasText = (slug: string) => Boolean(landingFor(slug)?.readHref);
const list = (xs: string[]) => xs.join("; ");
const freeReady = freeLaunch.filter((e) => hasText(e.slug)).map((e) => e.title.en);
const freeComing = freeLaunch.filter((e) => !hasText(e.slug)).map((e) => e.title.en);
const freeIncludes = [
  freeReady.length ? `${list(freeReady)} ${freeReady.length === 1 ? "is" : "are"} free to read now, with no account.` : "No free tale is ready to read yet.",
  freeComing.length ? `${list(freeComing)} ${freeComing.length === 1 ? "is" : "are"} free too, and Coming: not ready to read yet.` : "",
].filter(Boolean).join(" ");

export type Tier = {
  id: "free" | "night-edition" | "course-licence";
  name: string;
  kind: "free" | "waitlist" | "inquiry";
  /** What the tier includes, in one sentence. */
  includes: string;
  /** Where the tier's page or form is. */
  href: string;
  action: string;
};

export const TIERS: readonly Tier[] = [
  { id: "free", name: "Free", kind: "free", includes: freeIncludes, href: "/pricing#free", action: "See the free tales" },
  { id: "night-edition", name: "Night Edition", kind: "waitlist", includes: "The seven-tale offline bundle. Seven tales, with more to come: tales shown as Coming on the shelf arrive as updates if they are built.", href: "/pricing#night", action: "Join the waitlist" },
  { id: "course-licence", name: "Course Licence", kind: "inquiry", includes: "For a university or a department that wants to teach with the tales, the printed packet and the scans side by side. This is an inquiry, not an order.", href: "/pricing#course", action: "Send an inquiry" },
];

/** The tales in the free tier, in build order, from the catalogue. */
export const freeTierSlugs = (): string[] => SHELF_ENTRIES.filter((e) => e.launch === "locked" && e.free).map((e) => e.slug);
