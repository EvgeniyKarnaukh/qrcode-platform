import { LandingPage, landingMetadata } from "@/app/_components/landing/landing-page";

export function generateMetadata() {
  return landingMetadata("dynamic-qr-code");
}

export default function Page() {
  return <LandingPage slug="dynamic-qr-code" />;
}
