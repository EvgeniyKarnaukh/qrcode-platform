import { seoMetadata } from "@/app/_lib/seo";
import { Suspense } from "react";
import { relocalize } from "@/modules/i18n";
import { getLocale, getMessages } from "@/modules/i18n/server";
import { safeNextPath } from "@/app/_lib/origin";
import messages, { type LoginMessages } from "@/messages/login";
import { SiteFooter, SiteHeader } from "@/app/_components/site-chrome";
import { LoginForm } from "./login-form";

export function generateMetadata() {
  return seoMetadata("/login");
}

export default async function LoginPage({ searchParams }: PageProps<"/[lang]/login">) {
  const [t, locale] = await Promise.all([getMessages(messages), getLocale()]);
  return (
    <div className="flex min-h-screen flex-col bg-ground">
      <SiteHeader />
      <main className="mx-auto flex w-full max-w-[480px] flex-col gap-6 px-6 py-14">
        <h1 className="font-display text-4xl font-semibold">{t.title}</h1>
        <div className="rounded-card border border-line bg-surface p-6 sm:p-8">
          <Suspense fallback={<LoginForm t={t.form} next={relocalize(locale, "/dashboard")} />}>
            <Form searchParams={searchParams} t={t} />
          </Suspense>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}

async function Form({
  searchParams,
  t,
}: {
  searchParams: PageProps<"/[lang]/login">["searchParams"];
  t: LoginMessages;
}) {
  const [{ email, next, error }, locale] = await Promise.all([searchParams, getLocale()]);
  return (
    <>
      {error ? (
        <p role="alert" className="mb-4 rounded-control bg-alert-soft px-4 py-3">
          {t.linkExpired}
        </p>
      ) : null}
      <LoginForm
        t={t.form}
        email={typeof email === "string" ? email : undefined}
        next={relocalize(locale, safeNextPath(next))}
      />
    </>
  );
}
