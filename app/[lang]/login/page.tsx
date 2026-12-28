import { seoMetadata } from "@/app/_lib/seo";
import { getLocale, getMessages } from "@/modules/i18n/server";
import messages from "@/messages/login";
import { LogoMark, SiteFooter, SiteHeader } from "@/app/_components/site-chrome";
import { Landscape } from "@/app/_components/account/landscape";
import { LoginForm } from "./login-form";

export function generateMetadata() {
  return seoMetadata("/login");
}

export default async function LoginPage() {
  const [t, locale] = await Promise.all([getMessages(messages), getLocale()]);
  return (
    <div className="flex flex-col bg-white">
      <div className="flex min-h-dvh flex-col">
        <SiteHeader />
        <main className="mx-auto w-full max-w-[440px] px-5 pt-10 pb-[72px] sm:pt-[72px] sm:pb-[110px]">
          <LoginForm t={t.form} title={t.title} intro={t.intro} linkExpired={t.linkExpired} locale={locale}
            mark={<LogoMark className="size-[88px]" />} />
        </main>
        <Landscape />
      </div>
      <SiteFooter />
    </div>
  );
}
