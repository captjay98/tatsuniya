import { SHELF_ENTRIES, type ShelfCard } from "../shelf-data";
import { SOURCE_ROWS, PRIVACY, type SourceRow } from "../sources/sources-data";
import { NARRATION_NONE } from "../sources/tale-sources.js";
import { NOTHING_CHARGED } from "../../content/marketing/tiers";
import { PREVIEWS, type Preview } from "./TalePreview";
import { howItsMadeModel } from "./HowItsMadePage";
import { MarketingLayout } from "./MarketingLayout";

// MKT 6.6 (MKT-R8.1 to R8.4; MKT-P19). The FAQ. Each answer is at most 60 words and is built from a recorded fact: the catalogue, the
// review fields of the compiled tales, the narration line of each source row, the fields the server schemas keep. The FAQPage data is
// built from the same entries as the text, so they cannot differ.

export interface FaqEntry { q: string; a: string }

export function faqEntries(entries: readonly ShelfCard[], previews: Record<string, Preview>, sources: readonly SourceRow[]): FaqEntry[] {
  const m = howItsMadeModel(entries, previews, sources);
  const launch = entries.filter((e) => e.launch === "locked");
  const freeLaunch = launch.filter((e) => e.free);
  const freeReadable = freeLaunch.filter((e) => previews[e.slug]).map((e) => e.title.en);
  const freeComing = freeLaunch.filter((e) => !previews[e.slug]).map((e) => e.title.en);
  const launchSlugs = new Set(launch.map((e) => e.slug));
  const voices = sources.filter((s) => launchSlugs.has(s.slug) && s.audio !== NARRATION_NONE).length;
  const hausa = m.namedReviewers === 0
    ? `Not yet confirmed. The Hausa is a Modern Boko draft, re-spelled from the printed text, and it says so until a named Hausa reader signs it. ${m.namedReviewers} of ${m.launchCount} launch tales have a named reviewer on file.`
    : `A named Hausa reader has signed ${m.namedReviewers} of ${m.launchCount} launch tales. The others are labelled Modern Boko draft until a named Hausa reader signs them.`;
  const aloud = voices === 0
    ? "No tale has a voice yet: each is text only. When a voice is added it is labelled human narration, or synthetic voice with its provider, and it says which on the tale."
    : `${voices} of ${m.launchCount} launch tales have a voice. Each says on its page whether it is human narration or a synthetic voice with its provider. A tale with no voice says text only.`;
  return [
    { q: "Is it free?", a: `Yes, to start. ${freeReadable.length ? `${freeReadable.join("; ")} ${freeReadable.length === 1 ? "is" : "are"} free to read, with no account.` : "No free tale is ready to read yet."}${freeComing.length ? ` ${freeComing.join("; ")} ${freeComing.length === 1 ? "is" : "are"} free too and Coming.` : ""} The seven-tale Night Edition is a waitlist, and no price is set yet. ${NOTHING_CHARGED}` },
    { q: "Is the Hausa correct?", a: hausa },
    { q: "Who reads the tales aloud?", a: aloud },
    { q: "Is the art made by AI?", a: "Yes. The plates are AI-assisted and labelled so. The tool and prompt for each are recorded in its plate brief. A Hausa reader is to review them, and no plate review is recorded yet." },
    { q: "Does AI change the stories?", a: "No. The text is the printed telling of 1913 and 1914, and no AI writes, improves or extends a tale. Notes and glosses are labelled as ours." },
    { q: "How scary is it, and can I turn it down?", a: "There are four levels: Gentle, Night, Full Dark and Nightmare. Gentle widens the lamp and removes timers and sudden sounds, and Reduced Motion forces it. Nothing flashes more than three times a second, and sound never starts by itself." },
    { q: "Does it work offline?", a: "Yes, once a tale is downloaded. The pages work offline after your first visit. A tale you have not downloaded says Not downloaded until you are online again." },
    { q: "What do you collect?", a: `Only what you type. A waitlist form keeps: ${PRIVACY.waitlistFields.join(", ")}. A mistake report keeps: ${PRIVACY.reportFields.join(", ")}. There are no accounts and no third-party requests.` },
    { q: "Why the 1913 spelling and the new spelling?", a: "The 1913 and 1914 print is the proof, and its page scan opens beside the text. The modern Boko spelling is for reading. It re-spells the print and never changes a word." },
    { q: "Can a class use it?", a: `Yes. A printed class packet is built for each tale that has text: ${m.withTextCount} of ${m.launchCount} launch tales today. The page scans open beside the text. A Course Licence is an inquiry, not an order, and nothing is charged.` },
  ];
}

export function faqJsonLd(entries: readonly FaqEntry[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: entries.map((e) => ({ "@type": "Question" as const, name: e.q, acceptedAnswer: { "@type": "Answer" as const, text: e.a } })),
  };
}

export function FaqPage() {
  const entries = faqEntries(SHELF_ENTRIES, PREVIEWS, SOURCE_ROWS);
  // "<" is escaped so the data can never close its own script element.
  const json = JSON.stringify(faqJsonLd(entries)).replace(/</g, "\\u003c");
  return (
    <MarketingLayout current="faq">
      <article className="mkt-article mkt-faq" data-page="faq">
        <h1>Questions</h1>
        {entries.map((e, i) => (
          <section key={e.q} aria-labelledby={`faq-${i + 1}`}>
            <h2 id={`faq-${i + 1}`}>{e.q}</h2>
            <p>{e.a}</p>
          </section>
        ))}
        <p>Every claim has its evidence on the <a href="/sources">Sources page</a>, and the steps are on <a href="/how-its-made">How it&apos;s made</a>.</p>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: json }} />
      </article>
    </MarketingLayout>
  );
}
