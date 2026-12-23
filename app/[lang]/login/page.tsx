import { seoMetadata } from "@/app/_lib/seo";
import { getLocale, getMessages } from "@/modules/i18n/server";
import messages from "@/messages/login";
import { SiteFooter, SiteHeader } from "@/app/_components/site-chrome";
import { LoginForm } from "./login-form";

export function generateMetadata() {
  return seoMetadata("/login");
}

export default async function LoginPage() {
  const [t, locale] = await Promise.all([getMessages(messages), getLocale()]);
  return (
    <div className="flex min-h-screen flex-col bg-ground">
      <SiteHeader />
      <main className="mx-auto flex w-full max-w-[480px] flex-col gap-6 px-4 sm:px-6 py-9 sm:py-14">
        <div className="flex flex-col gap-3">
          <h1 className="font-display text-4xl font-semibold">{t.title}</h1>
          <p className="text-lg text-muted">{t.intro}</p>
        </div>
        <div className="rounded-card border border-line bg-surface p-5 sm:p-8">
          <LoginForm t={t.form} linkExpired={t.linkExpired} locale={locale} />
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
