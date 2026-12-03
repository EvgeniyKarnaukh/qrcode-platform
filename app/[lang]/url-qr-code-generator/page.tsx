import { LandingPage, landingMetadata } from "@/app/_components/landing/landing-page";

export const metadata = landingMetadata("url-qr-code-generator");

export default function Page() {
  return <LandingPage slug="url-qr-code-generator" />;
}
