import type { Metadata } from "next";
import { Suspense } from "react";
import { SiteFooter, SiteHeader } from "../_components/site-chrome";
import { LoginForm } from "./login-form";

export const metadata: Metadata = {
  title: "Sign in | Lifetime QR Code",
  robots: { index: false },
};

export default function LoginPage({ searchParams }: PageProps<"/login">) {
  return (
    <div className="flex min-h-screen flex-col bg-ground">
      <SiteHeader />
      <main className="mx-auto flex w-full max-w-[480px] flex-col gap-6 px-6 py-14">
        <h1 className="font-display text-4xl font-semibold">Sign in to your codes</h1>
        <div className="rounded-card border border-line bg-surface p-6 sm:p-8">
          <Suspense fallback={<LoginForm />}>
            <Form searchParams={searchParams} />
          </Suspense>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}

async function Form({ searchParams }: { searchParams: PageProps<"/login">["searchParams"] }) {
  const { email, next, error } = await searchParams;
  return (
    <>
      {error ? (
        <p role="alert" className="mb-4 rounded-control bg-alert-soft px-4 py-3">
          That sign-in link has expired or was already used. Ask for a new one below.
        </p>
      ) : null}
      <LoginForm email={typeof email === "string" ? email : undefined} next={typeof next === "string" ? next : undefined} />
    </>
  );
}
