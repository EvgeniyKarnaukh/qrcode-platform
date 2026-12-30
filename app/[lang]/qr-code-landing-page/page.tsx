import { LandingPage, landingMetadata } from "@/app/_components/landing/landing-page";

export function generateMetadata() {
  return landingMetadata("qr-code-landing-page");
}

export default function Page() {
  return <LandingPage slug="qr-code-landing-page" />;
}
