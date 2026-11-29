import type { Metadata } from "next";
import { Inter, Space_Grotesk } from "next/font/google";
import { format, languageAlternates, LOCALES } from "@/modules/i18n";
import { getLocale, getMessages } from "@/modules/i18n/server";
import messages from "@/messages/site";
import { site } from "@/app/_lib/site";
import "./globals.css";

const inter = Inter({ variable: "--font-inter", subsets: ["latin", "latin-ext", "cyrillic"] });
const spaceGrotesk = Space_Grotesk({ variable: "--font-space-grotesk", subsets: ["latin", "latin-ext"] });

export function generateStaticParams() {
  return LOCALES.map((lang) => ({ lang }));
}

export async function generateMetadata(): Promise<Metadata> {
  const t = await getMessages(messages);
  return {
    metadataBase: new URL(site.url),
    title: format(t.meta.title, { brand: site.brandName }),
    description: t.meta.description,
    alternates: { canonical: "/", languages: languageAlternates("/") },
    openGraph: { siteName: site.brandName, url: "/", type: "website", locale: await getLocale() },
  };
}

export default async function RootLayout({ children }: LayoutProps<"/[lang]">) {
  return (
    <html lang={await getLocale()} className={`${inter.variable} ${spaceGrotesk.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
