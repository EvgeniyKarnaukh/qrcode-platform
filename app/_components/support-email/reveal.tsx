"use client";

import { useActionState, useEffect, useRef, useState, type FormEvent } from "react";
import { formatParts } from "@/modules/i18n";
import { buttonPrimary, buttonSecondary } from "../chrome-classes";
import { revealSupportEmail } from "./actions";

interface Props {
  testId: string;
  label: string;
  failed: string;
  /** Sentence with an {email} placeholder. */
  addressLabel: string;
  subject?: string;
  primary: boolean;
}

export function RevealEmail({ testId, label, failed, addressLabel, subject, primary }: Props) {
  // Without JavaScript the browser posts the form and the server renders the address into the page.
  const [posted, formAction] = useActionState<string | null>(revealSupportEmail, null);
  const [loaded, setLoaded] = useState<string | null>(null);
  const [status, setStatus] = useState<"idle" | "loading" | "failed">("idle");
  const address = useRef<HTMLAnchorElement>(null);
  const email = loaded ?? posted;

  // The pressed button disappears, so move keyboard and screen reader focus to the address.
  useEffect(() => {
    if (loaded) address.current?.focus();
  }, [loaded]);

  // With JavaScript, a lost connection shows a message here instead of an error page.
  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    if (status === "loading") return;
    setStatus("loading");
    try {
      setLoaded(await revealSupportEmail());
    } catch {
      setStatus("failed");
    }
  }

  if (email) {
    const href = `mailto:${email}${subject ? `?subject=${encodeURIComponent(subject)}` : ""}`;
    return (
      <p className="mt-auto break-words text-ink-soft">
        {formatParts(addressLabel, {
          email: (
            <a key="email" ref={address} data-testid={testId} href={href} className="font-semibold underline underline-offset-4">
              {email}
            </a>
          ),
        })}
      </p>
    );
  }

  return (
    <form action={formAction} onSubmit={onSubmit} className="mt-auto flex flex-col gap-2">
      <button
        data-testid={`${testId}-show`}
        aria-busy={status === "loading"}
        className={`${primary ? buttonPrimary : buttonSecondary} w-fit`}
      >
        {label}
      </button>
      <span role="status" data-testid={`${testId}-status`} className="text-sm text-alert">
        {status === "failed" ? failed : ""}
      </span>
    </form>
  );
}
