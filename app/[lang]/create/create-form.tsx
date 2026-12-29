"use client";

import Link from "next/link";
import {ART,parsePage} from "@/modules/pages";
import type {PageEditorMessages} from "@/messages/page-editor";
import type {PageMessages} from "@/messages/page";
import {ArtPicker,PagePreview,PageIcon} from "@/app/_components/account/page-preview";
import { useActionState, useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { format, formatParts, href, plural, type Locale } from "@/modules/i18n";
import type en from "@/messages/site/en";
import type { Messages } from "@/modules/i18n";
type SiteMessages = Messages<typeof en>;
import type { PacksMessages } from "@/messages/packs";
import { createWithCredit, startCheckout, type CreateState, type CreditState } from "./actions";
import { Icon } from "@/app/_components/icon";
import { accountPrimary, accountQuiet, inputClass } from "@/app/_components/chrome-classes";
import { CodeStylePanel } from "@/app/_components/style/code-style-panel";
import { ScanCheckNote, StyledPicture, useScanCheck } from "@/app/_components/style/styled-code";
import { Sheet } from "@/app/_components/account/sheet";
import { ReviewChoice } from "@/app/_components/review-choice";
import { Turtle } from "@/app/_components/turtle";
import { createMatrix, DEFAULT_STYLE, isDefaultStyle, presetOf, renderStyledSvg, styleEcc } from "@/modules/qr-render";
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

export interface CreateFormProps {
  editor:PageEditorMessages; pageCopy:PageMessages; origin:string; initialKind?:"website"|"page";
  labels: { design: string; close: string };
  heading?: ReactNode;
  noScript?: boolean;
  price: string;
  copy: SiteMessages["formUi"];
  locale: Locale;
  styleMessages: CodeStyleMessages;
  sampleText: string;
  credits?: CreditOption;
  /** "Do not ask me for a review", or null while reviews are switched off (ADR 0017). */
  reviewLabel: string | null;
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
  labels,
  heading,
  noScript,
  copy,
  locale,
  styleMessages,
  sampleText,
  credits,
  reviewLabel,
  generator,
  draft,editor,pageCopy,origin,initialKind,
}: CreateFormProps & { draft: CreateDraft | null }) {
  const [kind, setKind] = useState<Kind|"page">(draft?.kind ?? initialKind ?? "website");
  const [page,setPage]=useState(draft?.page??parsePage(null));
  const [input, setInput] = useState<GeneratorInput>(draft?.input ?? EMPTY_INPUT);
  const [style, setStyle] = useState(draft?.style ?? DEFAULT_STYLE);
  const [kindsOpen, setKindsOpen] = useState(false);
  const [sheetOpen, setSheetOpen] = useState(false);
  const fields = useRef<HTMLDivElement>(null);
  const focusField = useRef(false);
  useLayoutEffect(() => {
    if (focusField.current) {
      focusField.current = false;
      fields.current?.querySelector<HTMLElement>("input, textarea, select")?.focus();
    }
  }, [kind, kindsOpen]);
  const ecc = styleEcc(style, "Q");
  const matrix = useMemo(() => createMatrix(sampleText, ecc), [sampleText, ecc]);
  const plain = isDefaultStyle(style);
  // Like the free generator's first shell, this is a fixed sample from our
  // server, never visitor content. Inline it so it needs no image decode;
  // user-controlled designs stay in image elements.
  const plainSvg = useMemo(() => plain ? renderStyledSvg(matrix, DEFAULT_STYLE, { pixelWidth: 640 }) : "", [matrix, plain]);
  const scan = useScanCheck(matrix, style, sampleText);
  const preset = presetOf(style);
  const row = "flex min-h-[54px] w-full cursor-pointer items-center gap-3 px-4 py-2 text-left text-[17px] font-medium";
  const outcome = kind === "website" || kind === "page" ? null : getOutcome(kind, input);
  const [paid, action, pending] = useActionState<CreateState, FormData>(startCheckout, {});
  const [credit, creditAction, creditPending] = useActionState<CreditState, FormData>(createWithCredit, {});
  const creditError = credit.issue ? credits?.t.destination[credit.issue] : credit.error ? credits?.t.errors[credit.error] : undefined;
  // Show whichever form action ran last with a problem, but only next to the kind it was about.
  const [cleared, setCleared] = useState<{ paid: CreateState; credit: CreditState } | null>(null);
  const stale = cleared?.paid === paid && cleared.credit === credit;
  const state = creditError ? { error: creditError, destination: credit.destination, name: credit.name } : paid;
  const error = stale ? undefined : state.error;
  const contentIssue = stale ? undefined : contentIssueText(credit.contentIssue ?? paid.contentIssue, generator, copy.contentErrors);
  const hasCredits = credits && credits.count > 0;
  const linkClass = "text-evergreen-deep underline underline-offset-4";
  const payment = (
    <>
      <div className="flex flex-col gap-2">
        <label className="flex cursor-pointer items-start gap-3 rounded-[14px] bg-white px-4 py-3.5 text-base leading-[1.45] text-ink">
          <input
            type="checkbox"
            name="consent"
            data-testid="create-consent"
            required
            defaultChecked={paid.consent}
            aria-invalid={Boolean(paid.consentError)}
            aria-describedby={paid.consentError ? "consent-error" : undefined}
            className="mt-0.5 size-6 flex-none accent-evergreen"
          />
          <span>{copy.consent}</span>
        </label>
        {paid.consentError && (
          <span id="consent-error" className="text-sm text-alert" role="status">
            {paid.consentError}
          </span>
        )}
      </div>
      <ReviewChoice label={reviewLabel} />
      <button
        type="submit"
        data-testid="create-checkout"
        disabled={pending || creditPending}
        className={`${accountPrimary} min-h-14 w-full [overflow-wrap:anywhere]`}
      >
        {pending ? copy.opening : format(copy.pay, { price })}
      </button>
      <p data-testid="create-accept" className="text-sm text-muted">
        {copy.oneTime}{" "}
        {formatParts(copy.accept, {
          terms: <Link key="terms" href={href(locale, "/terms")} className={linkClass}>{copy.terms}</Link>,
          refund: <Link key="refund" href={href(locale, "/refund-policy")} className={linkClass}>{copy.refund}</Link>,
        })}
      </p>
    </>
  );
  return (
    <form action={action} onSubmit={(event) => saveDraft(new FormData(event.currentTarget), input)}
      className="grid min-h-[800px] grid-cols-1 content-start items-start gap-4 lg:min-h-[590px] lg:grid-cols-[minmax(0,1fr)_400px] lg:gap-x-12" noValidate={!noScript}>
      <input type="hidden" name="lang" value={locale} />
      <input type="hidden" name="kind" value={kind} />
      <input type="hidden" name="content" value={kind==="page"?JSON.stringify(page):contentJson(kind, input)} />
      <input type="hidden" name="style" value={isDefaultStyle(style) ? "" : JSON.stringify(style)} />
      <div className="flex min-w-0 flex-col gap-5 lg:col-start-1 lg:row-start-1">
        {heading}
        <div className="flex min-w-0 flex-col gap-4 rounded-[20px] bg-white p-4">
          {noScript ? <p className="font-semibold">{generator.kinds.website}</p> : (
            <fieldset className="min-w-0">
              <legend className="mb-2 font-semibold">{editor.kind.question}</legend>
              <div className="divide-y divide-line">
                {(["website","page"] as const).map(id=><button type="button" key={id} data-testid={`create-kind-${id}`} aria-pressed={kind===id} className={`${row} rounded-xl aria-pressed:bg-aqua-soft`} onClick={()=>{setKind(id);setKindsOpen(false);setCleared({paid,credit});}}>
                  <PageIcon name={id}/><span className="min-w-0 flex-1">{editor.kind[id]}<span className="block text-sm font-normal text-muted">{id==="website"?editor.kind.websiteHint:editor.kind.pageHint}</span></span>{kind===id&&<Icon name="check"/>}
                </button>)}
                <button type="button" data-testid="create-kind-picker" aria-expanded={kindsOpen} className={row} onClick={()=>setKindsOpen(!kindsOpen)}>
                  <PageIcon name="other"/><span className="min-w-0 flex-1">{kind!=="website"&&kind!=="page"?generator.kinds[kind]:editor.kind.other}</span><Icon name="chevron-down" className={kindsOpen?"rotate-180":""}/>
                </button>
              </div>
              <div data-testid="create-kinds" hidden={!kindsOpen} className={kindsOpen ? "mt-3 flex flex-wrap gap-1.5" : "hidden"}>
                {KINDS.filter(id=>id!=="website").map(id => (
                  <button key={id} type="button" data-testid={`create-kind-${id}`} aria-pressed={kind === id}
                    onClick={() => { focusField.current = true; if (id !== kind) setCleared({ paid, credit }); setKind(id); setKindsOpen(false); }}
                    className="min-h-11 cursor-pointer rounded-full bg-quiet px-3.5 text-[15px] font-medium text-ink aria-pressed:bg-ink aria-pressed:text-white">
                    {generator.kinds[id]}
                  </button>
                ))}
              </div>
            </fieldset>
          )}
          <div ref={fields} className="flex min-w-0 flex-col gap-2">
            {kind==="page"?<>
              <label className="flex flex-col gap-1">{editor.field.name}<input data-testid="page-name-input" required maxLength={60} className={inputClass} value={page.name} onChange={e=>setPage({...page,name:e.target.value})}/></label>
              <label className="flex flex-col gap-1">{editor.field.text}<textarea data-testid="page-text-input" maxLength={200} className={inputClass} value={page.text} onChange={e=>setPage({...page,text:e.target.value})}/></label>
              <ArtPicker value={page.cover} t={editor} scroll onChange={id=>setPage({...page,cover:{kind:"art",id},color:ART[id].color})}/>
              <PagePreview content={page} t={editor} m={pageCopy} locale={locale} origin={origin}/>
              <p className="text-sm text-muted">{editor.afterPaying}</p>
              {(contentIssue||error)&&<p role="alert" className="text-alert">{contentIssue??error}</p>}
            </>:kind !== "website" ? (
              <>
                <TypeForm compact kind={kind} input={input} onChange={setInput} issue={outcome && "issue" in outcome ? outcome.issue : null} m={kind === "text" ? { ...generator, fields: { ...generator.fields, text: { ...generator.fields.text, hint: generator.paidTextHint } } } : generator} />
                <span data-testid="paid-content-help" className={`text-sm ${contentIssue || error ? "text-alert" : "text-muted"}`} role="status">{contentIssue ?? error ?? copy.contentHelp}</span>
              </>
            ) : (
              <>
                <label htmlFor="destination" className="sr-only">{copy.link}</label>
                <input id="destination" name="destination" data-testid="create-destination" type="url" inputMode="url"
                  autoComplete="url" required pattern={noScript ? String.raw`[hH][tT][tT][pP][sS]:\/\/.+` : undefined} placeholder="https://yourcafe.com/menu" defaultValue={state.destination ?? draft?.destination}
                  aria-invalid={Boolean(error)} aria-describedby="destination-help" className={inputClass} />
                <span id="destination-help" className={`text-sm ${error ? "text-alert" : "text-muted"}`} role="status">
                  {error ?? copy.linkHelp}
                </span>
              </>
            )}
          </div>
        </div>
      </div>
      <div className="mx-auto flex w-full min-w-0 flex-col items-center gap-2 lg:col-start-2 lg:row-start-1 lg:row-span-2 lg:self-center">
        {/* The head reaches above the drawing: the same room as on the home page. */}
        <div className="w-full max-w-[260px] pt-2 lg:max-w-[400px] lg:pt-0">
          <Turtle framed={Boolean(style.frame)}>
            {plain ? <div role="img" aria-label={styleMessages.previewLabel}
              dangerouslySetInnerHTML={{ __html: plainSvg }} className="[&>svg]:block [&>svg]:h-auto [&>svg]:w-full" />
              : <StyledPicture matrix={matrix} style={style} label={styleMessages.previewLabel} />}
          </Turtle>
        </div>
        {!noScript && !plain && <ScanCheckNote state={scan} t={styleMessages} />}
        <p className="text-center text-sm text-muted">{styleMessages.sampleNote}</p>
      </div>
      <div className="flex min-w-0 flex-col gap-3.5 lg:col-start-1 lg:row-start-2">
        <div className="divide-y divide-line rounded-2xl bg-white">
          {!noScript && <button type="button" data-testid="create-design-row" aria-haspopup="dialog" className={row} onClick={() => setSheetOpen(true)}>
            <Icon name="design" className="size-[21px] text-evergreen" /><span className="min-w-0 flex-1">{labels.design}</span>
            {preset && <span className="text-right text-[15px] font-normal text-muted">{styleMessages.presets[preset]}</span>}
            <Icon name="chevron-right" className="size-[18px] text-muted" />
          </button>}
          <details className="group" open={draft?.name || state.name ? true : undefined}>
            <summary data-testid="create-name-row" className={`${row} list-none [&::-webkit-details-marker]:hidden`}>
              <Icon name="tag" className="size-[21px] text-evergreen" /><span className="min-w-0 flex-1">{copy.nameShort}</span>
              <span className="text-right text-[15px] font-normal text-muted">{copy.optional}</span>
              <Icon name="chevron-down" className="size-[18px] text-muted group-open:rotate-180" />
            </summary>
            <div className="flex flex-col gap-2 px-4 pb-4">
              <input id="name" name="name" data-testid="create-name" aria-label={copy.nameShort} maxLength={120} placeholder={copy.example}
                defaultValue={state.name ?? draft?.name} className={inputClass} />
              <span className="text-sm text-muted">{copy.private}</span>
            </div>
          </details>
        </div>
        {hasCredits ? (
          <>
            {/* The pack or plan was bought with this consent already, so a credit asks for nothing more. */}
            <button type="submit" data-testid="create-use-credit" formAction={creditAction} disabled={pending || creditPending} className={`${accountPrimary} min-h-14 w-full`}>
              {creditPending ? credits.t.making : plural(credits.locale, credits.count, credits.t.useCredit)}
            </button>
            <details className="group" open={paid.consentError || paid.error ? true : undefined}>
              <summary data-testid="create-pay-instead" className="flex min-h-11 cursor-pointer list-none items-center justify-center gap-2 font-medium text-evergreen-deep [&::-webkit-details-marker]:hidden">
                {format(copy.payInstead, { price })}<Icon name="chevron-down" className="text-muted group-open:rotate-180" />
              </summary>
              <div className="flex flex-col gap-3.5 pt-1">{payment}</div>
            </details>
          </>
        ) : payment}
      </div>
      {!noScript && <Sheet open={sheetOpen} onClose={() => setSheetOpen(false)} label={labels.design} testId="create-design-sheet">
        <div className="sticky -top-7 z-10 flex flex-col items-center gap-2 bg-white pb-3">
          <h2 className="self-start font-display text-[25px] font-semibold">{labels.design}</h2>
          {sheetOpen && <StyledPicture matrix={matrix} style={style} label={styleMessages.previewLabel} maxWidth={140} />}
          {sheetOpen && <ScanCheckNote state={scan} t={styleMessages} />}
        </div>
        {sheetOpen && <CodeStylePanel compact style={style} onChange={setStyle} t={styleMessages} />}
        <button type="button" className={accountQuiet} data-testid="create-design-close" onClick={() => setSheetOpen(false)}>{labels.close}</button>
      </Sheet>}
    </form>
  );
}
