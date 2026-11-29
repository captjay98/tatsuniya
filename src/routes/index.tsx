import { createFileRoute } from "@tanstack/react-router";
import { seoHead, SEO_PAGES, websiteLd, organizationLd } from "../lib/marketing/seo";
import "../styles/fonts.css";
import "../styles/tokens.css";
import "../styles/public-pages.css";
import "../styles/marketing.css";
import { MarketingLayout } from "../lib/marketing/MarketingLayout";
import { waitlistSend } from "../lib/marketing/waitlist-send";
import { HowItWorks, HomeTales, HomeTiers, HomeClosing } from "../lib/marketing/HomeSections";
import { Deferred } from "../lib/marketing/Deferred";
import { HeroStatic, TrailerStatic } from "../lib/marketing/HomeStatic";
import { NightHead } from "../lib/marketing/NightHead";
import { HERO } from "../content/marketing/hero";

// Marketing home (D18 MKT-OP1). The server renders the Calm hero and the trailer poster (HomeStatic). The trailer code loads only after
// the visitor's first input; the hero code loads after the page is idle (the lamp drifts by itself, MKT-R2.1), review B-1.
// Same server function as /pricing.
const loadHero = () => import("../lib/marketing/LampHero").then((m) => m.LampHero);
const loadTrailer = () => import("../lib/marketing/TrailerPlayer").then((m) => m.TrailerPlayer);
const send = waitlistSend;

const heroCopy = (
  <>
    <h1>{HERO.name}</h1>
    <p className="mkt-hero-sentence">{HERO.sentence}</p>
  </>
);

export const Route = createFileRoute("/")({
  head: () => seoHead({ ...SEO_PAGES["/"]!, jsonLd: [websiteLd(), organizationLd()] }, undefined, "/"),
  component: () => (
    <MarketingLayout send={send} head={<NightHead />}>
      <Deferred when="idle" fallback={<HeroStatic>{heroCopy}</HeroStatic>} load={loadHero} render={(LampHero) => <LampHero>{heroCopy}</LampHero>} />
      <Deferred nearId="trailer" fallback={<TrailerStatic />} load={loadTrailer} render={(TrailerPlayer) => <TrailerPlayer />} />
      <HowItWorks />
      <HomeTales />
      <HomeTiers />
      <HomeClosing />
    </MarketingLayout>
  ),
});
