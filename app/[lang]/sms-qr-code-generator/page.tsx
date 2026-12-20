import { LandingPage, landingMetadata } from "@/app/_components/landing/landing-page";

export function generateMetadata() {
  return landingMetadata("sms-qr-code-generator");
}

export default function Page() {
  return <LandingPage slug="sms-qr-code-generator" />;
}
