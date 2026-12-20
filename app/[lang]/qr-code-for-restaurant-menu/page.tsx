import { LandingPage, landingMetadata } from "@/app/_components/landing/landing-page";

export function generateMetadata() {
  return landingMetadata("qr-code-for-restaurant-menu");
}

export default function Page() {
  return <LandingPage slug="qr-code-for-restaurant-menu" />;
}
