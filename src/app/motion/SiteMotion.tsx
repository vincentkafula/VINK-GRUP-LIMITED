import { useEffect, useLayoutEffect } from "react";
import { startPageMotion } from "./pageMotion";
import { startPointerMotion } from "./pointerMotion";

/**
 * The site's motion, mounted once by App. `pageOpen` is true while a public page (not a dashboard) is open over the home page.
 *
 * It also draws the backdrop that page transitions happen on: a sheet in the page colour, between the home page and the pages. Opening a page fades the sheet
 * in while the page rises over it; going from page to page never flashes the home page in between; closing fades the sheet away. While a page's code is still
 * downloading, the sheet shows a thin loading line (after a moment, so a fast connection never sees it).
 */
export function SiteMotion({ pageOpen }: { pageOpen: boolean }) {
  useEffect(() => startPointerMotion(), []);
  useLayoutEffect(() => (pageOpen ? startPageMotion() : undefined), [pageOpen]);     // a layout effect: blocks are held before the first paint, so nothing flashes
  return <div aria-hidden="true" className="vkm-backdrop" data-open={pageOpen ? "" : undefined}><span /></div>;
}
