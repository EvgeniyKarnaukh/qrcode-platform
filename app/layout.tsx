import type { Metadata } from "next";
import { Inter, Space_Grotesk } from "next/font/google";
import { site } from "./_lib/site";
import "./globals.css";

const inter = Inter({ variable: "--font-inter", subsets: ["latin", "latin-ext", "cyrillic"] });
const spaceGrotesk = Space_Grotesk({ variable: "--font-space-grotesk", subsets: ["latin", "latin-ext"] });

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: `Free QR code generator: website, Wi-Fi, WhatsApp, no sign-up | ${site.brandName}`,
  description:
    "Free QR codes for links, Wi-Fi, contacts, WhatsApp, email, SMS and maps. PNG, SVG or print-ready PDF, no sign-up, no watermark. Need to edit after printing? Make it permanent.",
  alternates: { canonical: "/" },
  openGraph: { siteName: site.brandName, url: "/", type: "website" },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${inter.variable} ${spaceGrotesk.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
