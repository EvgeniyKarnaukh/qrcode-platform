import { LandingPage, landingMetadata } from "@/app/_components/landing/landing-page";

export function generateMetadata() {
  return landingMetadata("whatsapp-qr-code-generator");
}

export default function Page() {
  return <LandingPage slug="whatsapp-qr-code-generator" />;
}
