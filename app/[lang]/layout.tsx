import type { Metadata } from "next";
import { Inter, Space_Grotesk } from "next/font/google";
import { format, href, languageAlternates, LOCALES } from "@/modules/i18n";
import { getLocale, getMessages } from "@/modules/i18n/server";
import messages from "@/messages/site";
import consentMessages from "@/messages/consent";
import { ConsentPanel } from "@/app/_components/consent/consent-panel";
import { cookieQuestionScript } from "@/app/_components/consent/question-script";
import { site } from "@/app/_lib/site";
import "./globals.css";

// Preload only Latin: next/font still emits the other Unicode ranges and the
// browser fetches them when the page actually uses those glyphs.
const inter = Inter({ variable: "--font-inter", subsets: ["latin"] });
const spaceGrotesk = Space_Grotesk({ variable: "--font-space-grotesk", subsets: ["latin"], weight: "600" });

export function generateStaticParams() {
  return LOCALES.map((lang) => ({ lang }));
}

export async function generateMetadata(): Promise<Metadata> {
  const [t, locale] = await Promise.all([getMessages(messages), getLocale()]);
  return {
    metadataBase: new URL(site.url),
    title: format(t.meta.title, { brand: site.brandName }),
    description: t.meta.description,
    alternates: { canonical: href(locale, "/"), languages: languageAlternates("/") },
    openGraph: { siteName: site.brandName, url: href(locale, "/"), type: "website", locale },
  };
}

export default async function RootLayout({ children }: LayoutProps<"/[lang]">) {
  const [locale, consent] = await Promise.all([getLocale(), getMessages(consentMessages)]);
  return (
    <html lang={locale} className={`${inter.variable} ${spaceGrotesk.variable} h-full antialiased`} suppressHydrationWarning>
      <body className="min-h-full flex flex-col">
        <script dangerouslySetInnerHTML={{ __html: cookieQuestionScript }} />
        <ConsentPanel t={consent} />
        {children}
      </body>
    </html>
  );
}
