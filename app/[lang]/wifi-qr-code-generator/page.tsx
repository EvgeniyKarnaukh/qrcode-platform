import { LandingPage, landingMetadata } from "@/app/_components/landing/landing-page";

export function generateMetadata() {
  return landingMetadata("wifi-qr-code-generator");
}

export default function Page() {
  return <LandingPage slug="wifi-qr-code-generator" />;
}
