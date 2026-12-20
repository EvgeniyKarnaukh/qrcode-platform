import { LandingPage, landingMetadata } from "@/app/_components/landing/landing-page";

export function generateMetadata() {
  return landingMetadata("phone-qr-code-generator");
}

export default function Page() {
  return <LandingPage slug="phone-qr-code-generator" />;
}
