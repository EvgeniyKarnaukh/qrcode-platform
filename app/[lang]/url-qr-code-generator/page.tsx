import { LandingPage, landingMetadata } from "@/app/_components/landing/landing-page";

export function generateMetadata() {
  return landingMetadata("url-qr-code-generator");
}

export default function Page() {
  return <LandingPage slug="url-qr-code-generator" />;
}
