import { LandingPage, landingMetadata } from "@/app/_components/landing/landing-page";

export function generateMetadata() {
  return landingMetadata("qr-code-for-google-reviews");
}

export default function Page() {
  return <LandingPage slug="qr-code-for-google-reviews" />;
}
