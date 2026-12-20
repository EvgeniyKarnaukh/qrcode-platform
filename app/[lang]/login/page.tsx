import type { Metadata } from "next";
import { Suspense } from "react";
import { format } from "@/modules/i18n";
import { getMessages } from "@/modules/i18n/server";
import messages, { type LoginMessages } from "@/messages/login";
import { SiteFooter, SiteHeader } from "@/app/_components/site-chrome";
import { site } from "@/app/_lib/site";
import { LoginForm } from "./login-form";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getMessages(messages);
  return { title: format(t.meta.title, { brand: site.brandName }), robots: { index: false } };
}

export default async function LoginPage({ searchParams }: PageProps<"/[lang]/login">) {
  const t = await getMessages(messages);
  return (
    <div className="flex min-h-screen flex-col bg-ground">
      <SiteHeader />
      <main className="mx-auto flex w-full max-w-[480px] flex-col gap-6 px-6 py-14">
        <h1 className="font-display text-4xl font-semibold">{t.title}</h1>
        <div className="rounded-card border border-line bg-surface p-6 sm:p-8">
          <Suspense fallback={<LoginForm t={t.form} />}>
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
  const { email, next, error } = await searchParams;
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
        next={typeof next === "string" ? next : undefined}
      />
    </>
  );
}
