import codeStyle from "@/messages/code-style";
import generatorCatalog from "@/messages/generator";
import gs1Catalog from "@/messages/gs1";
import landingCatalog from "@/messages/landing";
import { getMessages } from "@/modules/i18n/server";
import { Gs1Generator } from "@/app/_components/generator/gs1-generator";
import { LandingPage, landingMetadata } from "@/app/_components/landing/landing-page";

const SLUG = "gs1-digital-link-generator";

export function generateMetadata() {
  return landingMetadata(SLUG);
}

export default async function Page() {
  const [t, m, styleMessages, landing] = await Promise.all([
    getMessages(gs1Catalog),
    getMessages(generatorCatalog),
    getMessages(codeStyle),
    getMessages(landingCatalog),
  ]);
  const { h1, intro } = landing.pages[SLUG];
  return <LandingPage slug={SLUG} generator={<Gs1Generator t={t} m={m} styleMessages={styleMessages} heading={h1} intro={intro} />} />;
}
