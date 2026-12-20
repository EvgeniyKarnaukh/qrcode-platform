import { LandingPage, landingMetadata } from "@/app/_components/landing/landing-page";

export function generateMetadata() {
  return landingMetadata("vcard-qr-code-generator");
}

export default function Page() {
  return <LandingPage slug="vcard-qr-code-generator" />;
}
