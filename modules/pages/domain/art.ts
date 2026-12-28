/** Stable drawing IDs are persisted, never the SVG. Replace only the drawing file.
 * Retire a drawing by setting offered:false; never remove or reuse its ID. */
import cafe from "./art/cafe.ts";
import garden from "./art/garden.ts";
import salon from "./art/salon.ts";
import shop from "./art/shop.ts";
import workshop from "./art/workshop.ts";
import wellness from "./art/wellness.ts";
import event from "./art/event.ts";
import office from "./art/office.ts";
import plain from "./art/plain.ts";

export const ART = {
  cafe: { id: "cafe", color: "terracotta", offered: true, svg: cafe },
  garden: { id: "garden", color: "green", offered: true, svg: garden },
  salon: { id: "salon", color: "violet", offered: true, svg: salon },
  shop: { id: "shop", color: "teal", offered: true, svg: shop },
  workshop: { id: "workshop", color: "slate", offered: true, svg: workshop },
  wellness: { id: "wellness", color: "green", offered: true, svg: wellness },
  event: { id: "event", color: "blue", offered: true, svg: event },
  office: { id: "office", color: "blue", offered: true, svg: office },
  plain: { id: "plain", color: "teal", offered: true, svg: plain },
} as const;
export type ArtId = keyof typeof ART;
