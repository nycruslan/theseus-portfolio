import type { Profile } from "@/content/profile";
// Relative, not `@/`: the e2e checks load this module in Playwright's runner, which doesn't map
// tsconfig's paths, so what it loads at run time (these, and what they import) is relative.
import { type CaseStudy, caseStudies } from "../content/work";
import { type Callout, keyPlan } from "./key-plan";
import { leads, PARTICULARS_COMPANY } from "./particulars";
import { sentences } from "./sentences";

/**
 * Every font file the social card loads (app/opengraph-image.tsx), as paths from the project's
 * root: Sofia Sans regular and bold, the site's text face, then Sofia Sans Extra Condensed bold,
 * the display face the name is set in on / (.crew/sprint/41/review-iris.md, must 1). Static TTFs,
 * since satori reads TTF, OTF or WOFF and not the site's woff2, from Google Fonts (Sofia Sans v20,
 * Extra Condensed v6), under the SIL Open Font License beside them (assets/fonts/OFL.txt, the
 * Sofia Sans Project's for both widths). Read at build only, so they add no bytes to any page.
 */
export const CARD_FONTS = [
  "assets/fonts/SofiaSans-Regular.ttf",
  "assets/fonts/SofiaSans-Bold.ttf",
  "assets/fonts/SofiaSansExtraCondensed-Bold.ttf",
] as const;

/**
 * The figures' tilde (Iris, sprint 90): Sofia draws "~" nearly flat, so on the card, seen 600 wide,
 * "~55%" read as "-55%". / sets the tilde alone in "Figure Tilde Local", from Arial Bold or its
 * metric twin Liberation Sans Bold (app/globals.css), and satori has no local faces, so the card
 * carries Liberation Sans Bold cut to U+007E and renamed, under its own OFL beside it
 * (assets/fonts/OFL-Liberation.txt). Not a CARD_FONTS face, which are all Sofia Sans.
 */
export const CARD_TILDE_FONT = "assets/fonts/FigureTilde-Bold.ttf";

type CardSystem = { slug: string; title: string; callouts: Callout[] };

type CardText = {
  name: string;
  lead: string;
  leads: { term: string; phrase: string } | null;
  systems: CardSystem[];
};

/**
 * What the card says, all of it the owner's (.crew/sprint/90/contract.md, "The card's words"): his
 * name, the bio's first sentence by the sheet's rule (lib/sentences.ts), the key plan's Leads row
 * from the JPMorgan summary (lib/particulars.ts), and each system in the studies' order with the
 * figures the key plan quotes on it (lib/key-plan.ts, the one source), so the card never disagrees
 * with /. Plain data, so a check can read it outside Next; the studies are an argument so a check
 * can pass its own.
 */
export function cardText(
  profile: Profile,
  studies: readonly CaseStudy[] = caseStudies,
): CardText {
  const summary = profile.experience.find(
    (role) => role.company === PARTICULARS_COMPANY,
  )?.summary;
  return {
    name: profile.name,
    lead: sentences(profile.bio)[0] ?? "",
    leads: summary ? leads(summary) : null,
    systems: keyPlan(studies).map(({ study, callouts }) => ({
      slug: study.slug,
      title: study.title,
      callouts,
    })),
  };
}
