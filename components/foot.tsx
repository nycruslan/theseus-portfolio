import type { ReactNode } from "react";

// The phone's row below 768 px (.crew/sprint/31/contract.md, "The bar"; rest-390.webp): the bar
// holds four links there, so Read as page sits here at the left, underlined as it is in the bar, a
// 44 px target, with the page's motion control, where it has one, at the right. From 768 px the bar
// has room for both and the foot is gone, so exactly one Read as page and one control are ever
// shown. Read as page precedes the control in the DOM, so Tab reaches it first, as the eye does.
// /crew has both at the drawing's foot (.crew/sprint/36/contract.md); the sheet hangs them from
// the title block's ink rule, under the contact links (.crew/sprint/106/contract.md); the Log and
// its records set them
// under the h1, at the drawings' head (components/log.tsx; .crew/sprint/53/placement.md, the
// addendum).
export function Foot({ control }: { control?: ReactNode }) {
  return (
    <div data-foot="" className="foot">
      <a
        href="/read"
        className="flex items-center text-step-base whitespace-nowrap font-semibold text-foreground underline decoration-1 underline-offset-[6px] hover:decoration-2 max-[359px]:text-step-sm"
      >
        Read as page
      </a>
      {control}
    </div>
  );
}
