"use client";

import Link from "next/link";
import { useActionState, useMemo, useState, useSyncExternalStore } from "react";
import { format, formatParts, href, plural, type Locale } from "@/modules/i18n";
import type en from "@/messages/site/en";
import type { Messages } from "@/modules/i18n";
type SiteMessages = Messages<typeof en>;
import type { PacksMessages } from "@/messages/packs";
import { createWithCredit, startCheckout, type CreateState, type CreditState } from "./actions";
import { Icon } from "@/app/_components/icon";
import { buttonPrimary, buttonSecondary, inputClass } from "@/app/_components/chrome-classes";
import { CodeStyleField } from "@/app/_components/style/code-style-field";
import type { CodeStyleMessages } from "@/messages/code-style";
import type { GeneratorMessages } from "@/messages/generator";
import { EMPTY_INPUT, getOutcome, KINDS, type GeneratorInput, type Kind } from "@/app/_components/generator/kinds";
import { issueText, TypeForm } from "@/app/_components/generator/type-forms";
import type { ContentIssue } from "./actions";
import { parseDraft, readDraft, saveDraft, type CreateDraft } from "./draft";

/** Fields of one kind only, so the server never gets the others. */
const contentJson = (kind: Kind, input: GeneratorInput) => JSON.stringify(kind === "website" ? {} : { [kind]: input[kind] });

function contentIssueText(issue: ContentIssue | undefined, m: GeneratorMessages, copy: SiteMessages["formUi"]["contentErrors"]): string | undefined {
  if (!issue) return undefined;
  if (issue === "empty") return copy.empty;
  if (issue === "too-long") return copy["too-long"];
  if (issue === "unsafe") return copy.unsafe;
  return issueText(issue, m);
}

/** Shown only to a signed-in buyer who has pack credits. */
export interface CreditOption {
  count: number;
  locale: Locale;
  t: Pick<PacksMessages["credits"], "useCredit" | "making" | "errors"> & { destination: PacksMessages["bulk"]["form"]["destination"] };
}

interface CreateFormProps {
  price: string;
  copy: SiteMessages["formUi"];
  locale: Locale;
  styleMessages: CodeStyleMessages;
  sampleText: string;
  credits?: CreditOption;
  /** Kinds and fields of the free generator, reused for paid non-link codes (ADR 0012). */
  generator: GeneratorMessages;
}

const noSubscription = () => () => {};

/** Back from a canceled payment, the form opens with everything the buyer had typed. */
export function CreateForm(props: CreateFormProps) {
  const raw = useSyncExternalStore(noSubscription, readDraft, () => null);
  const draft = useMemo(() => parseDraft(raw), [raw]);
  return <Fields key={draft ? "draft" : "empty"} {...props} draft={draft} />;
}

function Fields({
  price,
  copy,
  locale,
  styleMessages,
  sampleText,
  credits,
  generator,
  draft,
}: CreateFormProps & { draft: CreateDraft | null }) {
  const [kind, setKind] = useState<Kind>(draft?.kind ?? "website");
  const [input, setInput] = useState<GeneratorInput>(draft?.input ?? EMPTY_INPUT);
  const outcome = kind === "website" ? null : getOutcome(kind, input);
  const [paid, action, pending] = useActionState<CreateState, FormData>(startCheckout, {});
  const [credit, creditAction, creditPending] = useActionState<CreditState, FormData>(createWithCredit, {});
  const creditError = credit.issue ? credits?.t.destination[credit.issue] : credit.error ? credits?.t.errors[credit.error] : undefined;
  // Show whichever form action ran last with a problem.
  const state = creditError ? { error: creditError, destination: credit.destination, name: credit.name } : paid;
  const contentIssue = contentIssueText(credit.contentIssue ?? paid.contentIssue, generator, copy.contentErrors);
  const hasCredits = credits && credits.count > 0;
  const linkClass = "text-evergreen-deep underline underline-offset-4";
  const payment = (
    <>
      <div className="flex flex-col gap-2">
        <label className="flex items-start gap-3 text-[15px] leading-snug text-ink-soft">
          <input
            type="checkbox"
            name="consent"
            data-testid="create-consent"
            required
            defaultChecked={paid.consent}
            aria-invalid={Boolean(paid.consentError)}
            aria-describedby={paid.consentError ? "consent-error" : undefined}
            className="mt-0.5 size-5 flex-none accent-evergreen"
          />
          <span>{copy.consent}</span>
        </label>
        {paid.consentError && (
          <span id="consent-error" className="text-sm text-alert" role="status">
            {paid.consentError}
          </span>
        )}
      </div>
      <button
        type="submit"
        data-testid="create-checkout"
        disabled={pending || creditPending}
        className={hasCredits ? buttonSecondary : buttonPrimary}
      >
        {pending ? copy.opening : format(copy.pay, { price })}
      </button>
      <p data-testid="create-accept" className="text-sm text-muted">
        {formatParts(copy.accept, {
          terms: <Link key="terms" href={href(locale, "/terms")} className={linkClass}>{copy.terms}</Link>,
          refund: <Link key="refund" href={href(locale, "/refund-policy")} className={linkClass}>{copy.refund}</Link>,
        })}
      </p>
      <p className="text-sm text-muted">{copy.payment}</p>
    </>
  );
  return (
    <form action={action} onSubmit={(event) => saveDraft(new FormData(event.currentTarget), input)} className="flex flex-col gap-5" noValidate>
      <input type="hidden" name="lang" value={locale} />
      <fieldset className="flex flex-col gap-2.5">
        <legend className="mb-2.5 text-sm font-medium">{generator.kindLegend}</legend>
        <div className="flex flex-wrap gap-2" data-testid="create-kinds">
          {KINDS.map((id) => (
            <button
              key={id}
              type="button"
              aria-pressed={kind === id}
              onClick={() => setKind(id)}
              data-testid={`create-kind-${id}`}
              className="min-h-11 cursor-pointer rounded-full border border-line-strong bg-surface px-4 text-[15px] font-medium text-ink aria-pressed:border-ink aria-pressed:bg-ink aria-pressed:text-white"
            >
              {generator.kinds[id]}
            </button>
          ))}
        </div>
      </fieldset>
      <input type="hidden" name="kind" value={kind} />
      <input type="hidden" name="content" value={contentJson(kind, input)} />
      {kind !== "website" ? (
        <div className="flex flex-col gap-4">
          <TypeForm kind={kind} input={input} onChange={setInput} issue={outcome && "issue" in outcome ? outcome.issue : null} m={kind === "text" ? { ...generator, fields: { ...generator.fields, text: { ...generator.fields.text, hint: generator.paidTextHint } } } : generator} />
          {contentIssue ? (
            <span className="text-sm text-alert" role="status">
              {contentIssue}
            </span>
          ) : null}
          <span data-testid="paid-content-help" className="text-sm text-muted">
            {copy.contentHelp}
          </span>
        </div>
      ) : (
      <div className="flex flex-col gap-2">
        <label htmlFor="destination" className="text-sm font-medium">
          {copy.link}
        </label>
        <input
          id="destination"
          name="destination"
          data-testid="create-destination"
          type="url"
          inputMode="url"
          autoComplete="url"
          required
          placeholder="https://yourcafe.com/menu"
          defaultValue={state.destination ?? draft?.destination}
          aria-invalid={Boolean(state.error)}
          aria-describedby="destination-help"
          className={inputClass}
        />
        <span id="destination-help" className={`text-sm ${state.error ? "text-alert" : "text-muted"}`} role="status">
          {state.error ?? copy.linkHelp}
        </span>
      </div>
      )}
      {kind !== "website" && state.error ? (
        <span className="text-sm text-alert" role="status">
          {state.error}
        </span>
      ) : null}
      <div className="flex flex-col gap-2">
        <label htmlFor="name" className="text-sm font-medium">
          {copy.name}
        </label>
        <input
          id="name"
          name="name"
          maxLength={120}
          placeholder={copy.example}
          defaultValue={state.name ?? draft?.name}
          className={inputClass}
        />
        <span className="text-sm text-muted">{copy.private}</span>
      </div>
      <div className="border-t border-line pt-5">
        <CodeStyleField name="style" sampleText={sampleText} t={styleMessages} initial={draft?.style} note={styleMessages.sampleNote} />
      </div>
      {hasCredits ? (
        <>
          {/* The pack or plan was bought with this consent already, so a credit asks for nothing more. */}
          <button type="submit" data-testid="create-use-credit" formAction={creditAction} disabled={pending || creditPending} className={buttonPrimary}>
            {creditPending ? credits.t.making : plural(credits.locale, credits.count, credits.t.useCredit)}
          </button>
          <details className="group border-t border-line" open={paid.consentError || paid.error ? true : undefined}>
            <summary data-testid="create-pay-instead" className="flex min-h-[50px] cursor-pointer list-none items-center justify-between gap-3 font-medium [&::-webkit-details-marker]:hidden">
              {format(copy.payInstead, { price })}
              <Icon name="chevron-down" className="text-muted group-open:rotate-180" />
            </summary>
            <div className="flex flex-col gap-4 pt-1">{payment}</div>
          </details>
        </>
      ) : (
        payment
      )}
    </form>
  );
}
