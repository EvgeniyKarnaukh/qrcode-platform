"use client";

import { useDeferredValue, useId, useMemo, useState } from "react";
import { getDestinationIssue, normalizeHttpUrl, type DestinationIssue } from "@/modules/codes";
import {
  buildContactPayload,
  buildWhatsAppPayload,
  buildWifiPayload,
  createMatrix,
  DEFAULT_COLORS,
  getColorIssue,
  matrixToPath,
  matrixToSvg,
  MAX_PAYLOAD_BYTES,
  payloadBytes,
  QUIET_ZONE,
  type ContactInput,
  type PayloadIssue,
  type QrMatrix,
  type WhatsAppInput,
  type WifiInput,
} from "@/modules/qr-render";
import { site } from "../_lib/site";

type Kind = "website" | "wifi" | "contact" | "whatsapp";

const KINDS: { id: Kind; label: string }[] = [
  { id: "website", label: "Website" },
  { id: "wifi", label: "Wi-Fi" },
  { id: "contact", label: "Contact card" },
  { id: "whatsapp", label: "WhatsApp" },
];

const EXAMPLE = createMatrix("https://example.com");

const URL_MESSAGES: Record<DestinationIssue, string> = {
  empty: "",
  "too-long": "This link is too long for a QR code. Use a shorter address.",
  "control-characters": "The link has hidden characters. Paste it again or type it.",
  "not-http": "Use a web address that starts with https://",
  "incomplete-host": "Add the full address, like https://yourcafe.com",
  invalid: "This does not look like a web address. Try https://yourcafe.com",
};

const PAYLOAD_MESSAGES: Record<PayloadIssue, string> = {
  "ssid-empty": "",
  "password-empty": "",
  "password-too-short": "WPA passwords are at least 8 characters.",
  "contact-empty": "",
  "email-invalid": "Check the email address, like anna@yourcafe.com",
  "phone-invalid": "Use the full number with country code, like +353 87 123 4567",
};

type Outcome = { text: string } | { message: string };

function getOutcome(
  kind: Kind,
  url: string,
  wifi: WifiInput,
  contact: ContactInput,
  whatsapp: WhatsAppInput,
): Outcome {
  if (kind === "website") {
    const issue = getDestinationIssue(url);
    if (issue) return { message: URL_MESSAGES[issue] };
    return { text: normalizeHttpUrl(url) };
  }
  const result =
    kind === "wifi"
      ? buildWifiPayload(wifi)
      : kind === "contact"
        ? buildContactPayload(contact)
        : buildWhatsAppPayload(whatsapp);
  if (!result.ok) {
    // An untouched form is not an error: only show messages once the person typed something.
    const touched =
      kind === "wifi"
        ? Boolean(wifi.ssid || wifi.password)
        : kind === "contact"
          ? Object.values(contact).some(Boolean)
          : Boolean(whatsapp.phone);
    return { message: touched ? PAYLOAD_MESSAGES[result.issue] : "" };
  }
  return { text: result.text };
}

function download(blob: Blob, filename: string) {
  const href = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = href;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(href), 1000);
}

function downloadPng(matrix: QrMatrix, colors: typeof DEFAULT_COLORS, filename: string) {
  const side = matrix.size + QUIET_ZONE * 2;
  // Whole pixels per module keep edges sharp; about 1200 px is enough for A4 print.
  const scale = Math.max(8, Math.floor(1200 / side));
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = side * scale;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  ctx.fillStyle = colors.background;
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = colors.foreground;
  matrix.modules.forEach((row, y) =>
    row.forEach((dark, x) => {
      if (dark) ctx.fillRect((x + QUIET_ZONE) * scale, (y + QUIET_ZONE) * scale, scale, scale);
    }),
  );
  canvas.toBlob((blob) => blob && download(blob, filename), "image/png");
}

const inputClass =
  "min-h-14 w-full rounded-control border border-line-strong bg-surface px-4 text-[17px] text-ink placeholder:text-muted aria-[invalid=true]:border-2 aria-[invalid=true]:border-alert";
const labelClass = "text-sm font-medium";

function Field({
  label,
  hint,
  error,
  children,
}: {
  label: string;
  hint?: string;
  error?: string;
  children: (props: { id: string; "aria-invalid": boolean; "aria-describedby"?: string }) => React.ReactNode;
}) {
  const id = useId();
  const noteId = `${id}-note`;
  const note = error || hint;
  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={id} className={labelClass}>
        {label}
      </label>
      {children({ id, "aria-invalid": Boolean(error), "aria-describedby": note ? noteId : undefined })}
      {note ? (
        <span id={noteId} className={`text-sm ${error ? "text-alert" : "text-muted"}`}>
          {note}
        </span>
      ) : null}
    </div>
  );
}

export function FreeGenerator() {
  const [kind, setKind] = useState<Kind>("website");
  const [url, setUrl] = useState("");
  const [wifi, setWifi] = useState<WifiInput>({ ssid: "", password: "", security: "WPA", hidden: false });
  const [contact, setContact] = useState<ContactInput>({
    firstName: "",
    lastName: "",
    phone: "",
    email: "",
    company: "",
    website: "",
  });
  const [whatsapp, setWhatsapp] = useState<WhatsAppInput>({ phone: "", message: "" });
  const [colors, setColors] = useState(DEFAULT_COLORS);

  const outcome = getOutcome(kind, url, wifi, contact, whatsapp);
  const text = "text" in outcome ? outcome.text : null;
  const tooLong = text !== null && payloadBytes(text) > MAX_PAYLOAD_BYTES;
  const deferredText = useDeferredValue(tooLong ? null : text);
  const matrix = useMemo(() => (deferredText ? createMatrix(deferredText) : null), [deferredText]);
  const ready = matrix !== null && text !== null && !tooLong;
  const shown = matrix ?? EXAMPLE;
  const path = useMemo(() => matrixToPath(shown), [shown]);
  const side = shown.size + QUIET_ZONE * 2;
  const colorIssue = getColorIssue(colors.foreground, colors.background);
  const message = tooLong
    ? "Too much text for one QR code. Shorten it."
    : "message" in outcome
      ? outcome.message
      : "";

  const hint = ready
    ? "Scan with your phone camera to test it"
    : "Example code. Fill in the form to make yours.";

  return (
    <div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-2">
      <div className="flex flex-col gap-7">
        <div className="flex flex-col gap-4">
          <h1 className="font-display text-[40px] font-semibold leading-[1.05] tracking-[-0.02em] sm:text-[56px]">
            Free QR code generator. Codes that never stop working.
          </h1>
          <p className="max-w-[520px] text-lg text-muted">
            Make one free in seconds. Pay once to change the link later and see scans. No subscription.
          </p>
        </div>

        <form
          className="flex flex-col gap-5 rounded-card border border-line bg-surface p-6"
          onSubmit={(event) => event.preventDefault()}
          noValidate
        >
          <fieldset className="flex flex-col gap-2.5">
            <legend className="mb-2.5 text-sm font-medium">What should it open?</legend>
            <div className="flex flex-wrap gap-2">
              {KINDS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  aria-pressed={kind === item.id}
                  onClick={() => setKind(item.id)}
                  className="min-h-11 cursor-pointer rounded-full border border-line-strong bg-surface px-4 text-[15px] font-medium text-ink aria-pressed:border-ink aria-pressed:bg-ink aria-pressed:text-white"
                >
                  {item.label}
                </button>
              ))}
            </div>
          </fieldset>

          {kind === "website" ? (
            <Field label="Link" error={message || undefined}>
              {(props) => (
                <input
                  {...props}
                  type="url"
                  inputMode="url"
                  autoComplete="url"
                  placeholder="https://yourcafe.com/menu"
                  value={url}
                  onChange={(event) => setUrl(event.target.value)}
                  className={inputClass}
                />
              )}
            </Field>
          ) : null}

          {kind === "wifi" ? (
            <>
              <Field label="Network name (SSID)">
                {(props) => (
                  <input
                    {...props}
                    autoComplete="off"
                    placeholder="Cafe Guest"
                    value={wifi.ssid}
                    onChange={(event) => setWifi({ ...wifi, ssid: event.target.value })}
                    className={inputClass}
                  />
                )}
              </Field>
              <div className="flex flex-col gap-2">
                <label htmlFor="wifi-security" className={labelClass}>
                  Security
                </label>
                <select
                  id="wifi-security"
                  value={wifi.security}
                  onChange={(event) => setWifi({ ...wifi, security: event.target.value as WifiInput["security"] })}
                  className={inputClass}
                >
                  <option value="WPA">WPA / WPA2 / WPA3 (most networks)</option>
                  <option value="WEP">WEP (old routers)</option>
                  <option value="nopass">No password</option>
                </select>
              </div>
              {wifi.security !== "nopass" ? (
                <Field label="Password" error={message || undefined}>
                  {(props) => (
                    <input
                      {...props}
                      type="text"
                      autoComplete="off"
                      spellCheck={false}
                      value={wifi.password}
                      onChange={(event) => setWifi({ ...wifi, password: event.target.value })}
                      className={inputClass}
                    />
                  )}
                </Field>
              ) : null}
              <label className="flex min-h-11 cursor-pointer items-center gap-3 text-[15px]">
                <input
                  type="checkbox"
                  checked={wifi.hidden}
                  onChange={(event) => setWifi({ ...wifi, hidden: event.target.checked })}
                  className="size-5 accent-ink"
                />
                Hidden network
              </label>
            </>
          ) : null}

          {kind === "contact" ? (
            <>
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <Field label="First name">
                  {(props) => (
                    <input
                      {...props}
                      autoComplete="given-name"
                      value={contact.firstName}
                      onChange={(event) => setContact({ ...contact, firstName: event.target.value })}
                      className={inputClass}
                    />
                  )}
                </Field>
                <Field label="Last name">
                  {(props) => (
                    <input
                      {...props}
                      autoComplete="family-name"
                      value={contact.lastName}
                      onChange={(event) => setContact({ ...contact, lastName: event.target.value })}
                      className={inputClass}
                    />
                  )}
                </Field>
              </div>
              <Field
                label="Phone"
                error={message && message === PAYLOAD_MESSAGES["phone-invalid"] ? message : undefined}
              >
                {(props) => (
                  <input
                    {...props}
                    type="tel"
                    autoComplete="tel"
                    placeholder="+353 87 123 4567"
                    value={contact.phone}
                    onChange={(event) => setContact({ ...contact, phone: event.target.value })}
                    className={inputClass}
                  />
                )}
              </Field>
              <Field
                label="Email"
                error={message && message === PAYLOAD_MESSAGES["email-invalid"] ? message : undefined}
              >
                {(props) => (
                  <input
                    {...props}
                    type="email"
                    autoComplete="email"
                    value={contact.email}
                    onChange={(event) => setContact({ ...contact, email: event.target.value })}
                    className={inputClass}
                  />
                )}
              </Field>
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <Field label="Company">
                  {(props) => (
                    <input
                      {...props}
                      autoComplete="organization"
                      value={contact.company}
                      onChange={(event) => setContact({ ...contact, company: event.target.value })}
                      className={inputClass}
                    />
                  )}
                </Field>
                <Field label="Website">
                  {(props) => (
                    <input
                      {...props}
                      type="url"
                      inputMode="url"
                      autoComplete="url"
                      value={contact.website}
                      onChange={(event) => setContact({ ...contact, website: event.target.value })}
                      className={inputClass}
                    />
                  )}
                </Field>
              </div>
            </>
          ) : null}

          {kind === "whatsapp" ? (
            <>
              <Field label="WhatsApp number" hint={message ? undefined : "With country code"} error={message || undefined}>
                {(props) => (
                  <input
                    {...props}
                    type="tel"
                    autoComplete="tel"
                    placeholder="+353 87 123 4567"
                    value={whatsapp.phone}
                    onChange={(event) => setWhatsapp({ ...whatsapp, phone: event.target.value })}
                    className={inputClass}
                  />
                )}
              </Field>
              <Field label="Message (optional)" hint="Pre-filled when the chat opens">
                {(props) => (
                  <textarea
                    {...props}
                    rows={3}
                    placeholder="Hi! I'd like to book a table."
                    value={whatsapp.message}
                    onChange={(event) => setWhatsapp({ ...whatsapp, message: event.target.value })}
                    className={`${inputClass} py-3`}
                  />
                )}
              </Field>
            </>
          ) : null}

          <details className="border-t border-line pt-4">
            <summary className="min-h-7 cursor-pointer font-medium">Colour</summary>
            <div className="mt-4 flex flex-col gap-4">
              <div className="flex flex-wrap gap-6">
                <label className="flex min-h-11 items-center gap-3 text-[15px]">
                  <input
                    type="color"
                    value={colors.foreground}
                    onChange={(event) => setColors({ ...colors, foreground: event.target.value })}
                    className="h-11 w-14 cursor-pointer rounded-lg border border-line-strong bg-surface p-1"
                  />
                  Code colour
                </label>
                <label className="flex min-h-11 items-center gap-3 text-[15px]">
                  <input
                    type="color"
                    value={colors.background}
                    onChange={(event) => setColors({ ...colors, background: event.target.value })}
                    className="h-11 w-14 cursor-pointer rounded-lg border border-line-strong bg-surface p-1"
                  />
                  Background
                </label>
                <button
                  type="button"
                  onClick={() => setColors(DEFAULT_COLORS)}
                  className="min-h-11 cursor-pointer px-3 text-[15px] font-medium underline underline-offset-4"
                >
                  Reset
                </button>
              </div>
              <p role="status" className={`text-sm ${colorIssue ? "text-alert" : "text-muted"}`}>
                {colorIssue === "low-contrast"
                  ? "These colours are too close. Many phones will not scan this code."
                  : colorIssue === "inverted"
                    ? "Light code on a dark background does not scan on many phones. Keep the code darker."
                    : "Keep the code dark on a light background so every phone can scan it."}
              </p>
            </div>
          </details>
        </form>
      </div>

      <div className="flex flex-col items-center gap-4 rounded-[20px] border border-line bg-surface p-6 sm:p-8">
        <svg
          viewBox={`0 0 ${side} ${side}`}
          shapeRendering="crispEdges"
          role="img"
          aria-label={ready ? "Your QR code" : "Example QR code"}
          className={`aspect-square w-full max-w-[320px] rounded-lg transition-opacity ${ready ? "" : "opacity-25"}`}
        >
          <rect width={side} height={side} fill={colors.background} />
          <path d={path} fill={colors.foreground} />
        </svg>
        <span aria-live="polite" className="text-center text-sm text-muted">
          {hint}
        </span>
        <div className="flex w-full flex-wrap justify-center gap-3">
          <button
            type="button"
            disabled={!ready}
            onClick={() => matrix && downloadPng(matrix, colors, `qr-${kind}.png`)}
            className="min-h-13 flex-[1_1_160px] cursor-pointer rounded-control bg-ink px-6 font-semibold text-white disabled:cursor-not-allowed disabled:opacity-40"
          >
            Download PNG
          </button>
          <button
            type="button"
            disabled={!ready}
            onClick={() =>
              matrix &&
              download(new Blob([matrixToSvg(matrix, colors)], { type: "image/svg+xml" }), `qr-${kind}.svg`)
            }
            className="min-h-13 flex-[1_1_120px] cursor-pointer rounded-control border border-line-strong bg-surface px-6 font-medium text-ink disabled:cursor-not-allowed disabled:opacity-40"
          >
            SVG
          </button>
        </div>
        <div className="flex w-full flex-col gap-3 rounded-[14px] bg-evergreen-soft p-5">
          <div className="flex items-start gap-3">
            <ShieldIcon />
            <div className="flex flex-col gap-0.5">
              <strong className="font-semibold text-evergreen-deep">Printing this? Make it permanent.</strong>
              <span className="text-[15px] text-evergreen-ink">
                Change the link after printing, see scans, and keep it working forever, even if you stop paying us.
              </span>
            </div>
          </div>
          <a
            href="#permanent"
            className="flex min-h-12 items-center justify-center rounded-control bg-evergreen px-4 font-semibold text-white no-underline hover:bg-evergreen-deep"
          >
            Make it permanent, {site.permanentPrice} once
          </a>
        </div>
      </div>
    </div>
  );
}

export function ShieldIcon({ size = 24 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="mt-0.5 flex-none text-evergreen-deep"
    >
      <path d="M12 3l7 3v5c0 4.5-3 8.5-7 10-4-1.5-7-5.5-7-10V6l7-3z" />
      <path d="M9 12l2 2 4-4" />
    </svg>
  );
}
