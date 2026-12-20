import { LandingPage, landingMetadata } from "@/app/_components/landing/landing-page";

export function generateMetadata() {
  return landingMetadata("text-qr-code-generator");
}

export default function Page() {
  return <LandingPage slug="text-qr-code-generator" />;
}
