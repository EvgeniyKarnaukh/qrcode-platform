import { LandingPage, landingMetadata } from "@/app/_components/landing/landing-page";

export function generateMetadata() {
  return landingMetadata("email-qr-code-generator");
}

export default function Page() {
  return <LandingPage slug="email-qr-code-generator" />;
}
