import type { ReactNode } from "react";
import { Landscape } from "./landscape";
import { SiteFooter } from "../site-chrome";

/** The white ground, the pond and the footer around a signed-in page. `bottom`: on a phone the page's buttons end at the bottom of the screen, so the pond is left out there. */
export function AccountPage({ children, bottom = false }: { children: ReactNode; bottom?: boolean }) {
  return <div className="flex flex-col bg-white">
    <div className="flex min-h-dvh flex-col">
      {children}
      <Landscape className={bottom ? "max-sm:hidden" : undefined} />
    </div>
    <SiteFooter languages />
  </div>;
}
