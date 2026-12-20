import { LandingPage, landingMetadata } from "@/app/_components/landing/landing-page";

export function generateMetadata() {
  return landingMetadata("location-qr-code-generator");
}

export default function Page() {
  return <LandingPage slug="location-qr-code-generator" />;
}
