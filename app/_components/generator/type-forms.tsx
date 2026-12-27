"use client";

import { useId, type ReactNode } from "react";
import type { WifiInput } from "@/modules/qr-render";
import type { GeneratorMessages } from "@/messages/generator";
import type { GeneratorInput, Issue, Kind } from "./kinds";
import { Icon } from "../icon";

export const inputClass =
  "min-h-14 w-full rounded-control border border-line-strong bg-surface px-4 text-[17px] text-ink placeholder:text-muted aria-[invalid=true]:border-2 aria-[invalid=true]:border-alert";
const labelClass = "text-sm font-medium";

type FieldProps = { id: string; "aria-invalid": boolean; "aria-describedby"?: string };

export function Field({
  label,
  hint,
  error,
  children,
  hideLabel = false,
}: {
  label: string;
  hideLabel?: boolean;
  hint?: string;
  error?: string;
  children: (props: FieldProps) => ReactNode;
}) {
  const id = useId();
  const noteId = `${id}-note`;
  const note = error || hint;
  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={id} className={hideLabel ? "sr-only" : labelClass}>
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

export function issueText(issue: Issue | null, m: GeneratorMessages): string | undefined {
  if (!issue) return undefined;
  if (issue in m.issues.url) return m.issues.url[issue as keyof GeneratorMessages["issues"]["url"]];
  if (issue in m.issues) return m.issues[issue as Exclude<keyof GeneratorMessages["issues"], "url" | "tooLong" | "tooLongLogo">];
  return undefined;
}

interface TextInputProps {
  label: string;
  hideLabel?: boolean;
  hint?: string;
  error?: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  type?: "text" | "url" | "tel" | "email";
  autoComplete?: string;
  multiline?: boolean;
  testId?: string;
}

function TextInput({ label, hint, error, value, onChange, placeholder, type = "text", autoComplete, multiline, testId, hideLabel }: TextInputProps) {
  return (
    <Field label={label} hint={hint} error={error} hideLabel={hideLabel}>
      {(props) =>
        multiline ? (
          <textarea
            {...props}
            data-testid={testId}
            rows={3}
            placeholder={placeholder}
            value={value}
            onChange={(event) => onChange(event.target.value)}
            className={`${inputClass} py-3`}
          />
        ) : (
          <input
            {...props}
            data-testid={testId}
            type={type}
            inputMode={type === "url" ? "url" : type === "tel" ? "tel" : type === "email" ? "email" : undefined}
            autoComplete={autoComplete ?? "off"}
            spellCheck={type === "text" ? undefined : false}
            placeholder={placeholder}
            value={value}
            onChange={(event) => onChange(event.target.value)}
            className={inputClass}
          />
        )
      }
    </Field>
  );
}

/** The form fields for one kind. Owns no state: the generator passes input and setters. */
export function TypeForm({
  kind,
  input,
  onChange,
  issue,
  m,
  compact = false,
}: {
  compact?: boolean;
  kind: Kind;
  input: GeneratorInput;
  onChange: (next: GeneratorInput) => void;
  issue: Issue | null;
  m: GeneratorMessages;
}) {
  const f = m.fields;
  const error = issueText(issue, m);
  const errorFor = (...issues: Issue[]) => (issue && issues.includes(issue) ? error : undefined);
  const set = <K extends keyof GeneratorInput>(key: K, value: GeneratorInput[K]) => onChange({ ...input, [key]: value });

  switch (kind) {
    case "website":
      return (
        <TextInput
          testId={compact ? "free-link" : undefined}
          label={f.link.label}
          hideLabel={compact}
          type="url"
          autoComplete="url"
          placeholder={f.link.placeholder}
          value={input.url}
          onChange={(url) => set("url", url)}
          error={error}
        />
      );

    case "wifi": {
      const wifi = input.wifi;
      const setWifi = (next: Partial<WifiInput>) => set("wifi", { ...wifi, ...next });
      return (
        <>
          <TextInput
            testId={compact ? "free-wifi-ssid" : undefined}
            label={f.ssid.label}
            placeholder={f.ssid.placeholder}
            value={wifi.ssid}
            onChange={(ssid) => setWifi({ ssid })}
          />
          {wifi.security !== "nopass" ? (
            <TextInput
              testId={compact ? "free-wifi-password" : undefined}
              label={f.wifiPassword.label}
              value={wifi.password}
              onChange={(password) => setWifi({ password })}
              error={errorFor("password-too-short")}
            />
          ) : null}
          <details className="public-details">
            <summary data-testid="wifi-options" className="flex min-h-11 cursor-pointer items-center gap-1.5 text-base font-medium text-muted [overflow-wrap:anywhere]">
              <span>{f.security.label}: {wifi.security === "nopass" ? f.security.none : wifi.security}</span>
              <Icon name="chevron-down" className="details-chevron size-[18px]" />
            </summary>
            <div className="flex flex-col gap-3 pt-1">
              <div className="flex flex-col gap-2">
                <label htmlFor="wifi-security" className={labelClass}>
                  {f.security.label}
                </label>
                <select
                  id="wifi-security"
                  data-testid="wifi-security"
                  value={wifi.security}
                  onChange={(event) => setWifi({ security: event.target.value as WifiInput["security"] })}
                  className={inputClass}
                >
                  <option value="WPA">{f.security.wpa}</option>
                  <option value="WEP">{f.security.wep}</option>
                  <option value="nopass">{f.security.none}</option>
                </select>
              </div>
              <label className="flex min-h-11 cursor-pointer items-center gap-3 text-[15px]">
                <input
                  type="checkbox"
                  data-testid="wifi-hidden"
                  checked={wifi.hidden}
                  onChange={(event) => setWifi({ hidden: event.target.checked })}
                  className="size-5 accent-ink"
                />
                {f.hidden.label}
              </label>
            </div>
          </details>
        </>
      );
    }

    case "contact": {
      const c = input.contact;
      const setContact = (next: Partial<typeof c>) => set("contact", { ...c, ...next });
      return (
        <>
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <TextInput
              testId="contact-firstName"
              label={f.firstName.label}
              autoComplete="given-name"
              value={c.firstName}
              onChange={(firstName) => setContact({ firstName })}
            />
            <TextInput
              testId="contact-lastName"
              label={f.lastName.label}
              autoComplete="family-name"
              value={c.lastName}
              onChange={(lastName) => setContact({ lastName })}
            />
          </div>
          <TextInput
            testId="contact-contactPhone"
            label={f.contactPhone.label}
            type="tel"
            autoComplete="tel"
            placeholder={f.contactPhone.placeholder}
            value={c.phone}
            onChange={(phone) => setContact({ phone })}
            error={errorFor("phone-invalid")}
          />
          <TextInput
            testId="contact-contactEmail"
            label={f.contactEmail.label}
            type="email"
            autoComplete="email"
            value={c.email}
            onChange={(email) => setContact({ email })}
            error={errorFor("email-invalid")}
          />
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <TextInput
              testId="contact-company"
              label={f.company.label}
              autoComplete="organization"
              value={c.company}
              onChange={(company) => setContact({ company })}
            />
            <TextInput
              testId="contact-contactWebsite"
              label={f.contactWebsite.label}
              type="url"
              autoComplete="url"
              value={c.website}
              onChange={(website) => setContact({ website })}
            />
          </div>
        </>
      );
    }

    case "whatsapp":
      return (
        <>
          <TextInput
            testId="whatsapp-phone"
            label={f.whatsappPhone.label}
            hint={f.whatsappPhone.hint}
            type="tel"
            autoComplete="tel"
            placeholder={f.whatsappPhone.placeholder}
            value={input.whatsapp.phone}
            onChange={(phone) => set("whatsapp", { ...input.whatsapp, phone })}
            error={errorFor("phone-invalid")}
          />
          <TextInput
            testId="whatsapp-message"
            label={f.whatsappMessage.label}
            hint={f.whatsappMessage.hint}
            placeholder={f.whatsappMessage.placeholder}
            multiline
            value={input.whatsapp.message}
            onChange={(message) => set("whatsapp", { ...input.whatsapp, message })}
          />
        </>
      );

    case "text":
      return (
        <TextInput
          testId="free-text"
          label={f.text.label}
          hideLabel={compact}
          hint={f.text.hint}
          placeholder={f.text.placeholder}
          multiline
          value={input.text}
          onChange={(text) => set("text", text)}
        />
      );

    case "email":
      return (
        <>
          <TextInput
            testId="email-to"
            label={f.emailTo.label}
            type="email"
            autoComplete="email"
            placeholder={f.emailTo.placeholder}
            value={input.email.to}
            onChange={(to) => set("email", { ...input.email, to })}
            error={errorFor("email-invalid")}
          />
          <TextInput
            testId="email-subject"
            label={f.emailSubject.label}
            placeholder={f.emailSubject.placeholder}
            value={input.email.subject}
            onChange={(subject) => set("email", { ...input.email, subject })}
          />
          <TextInput
            testId="email-body"
            label={f.emailBody.label}
            placeholder={f.emailBody.placeholder}
            multiline
            value={input.email.body}
            onChange={(body) => set("email", { ...input.email, body })}
          />
        </>
      );

    case "phone":
      return (
        <TextInput
          testId="free-phone"
          label={f.phone.label}
          hideLabel={compact}
          hint={f.phone.hint}
          type="tel"
          autoComplete="tel"
          placeholder={f.phone.placeholder}
          value={input.phone.phone}
          onChange={(phone) => set("phone", { phone })}
          error={errorFor("phone-invalid")}
        />
      );

    case "sms":
      return (
        <>
          <TextInput
            testId="sms-phone"
            label={f.smsPhone.label}
            type="tel"
            autoComplete="tel"
            placeholder={f.smsPhone.placeholder}
            value={input.sms.phone}
            onChange={(phone) => set("sms", { ...input.sms, phone })}
            error={errorFor("phone-invalid")}
          />
          <TextInput
            testId="sms-message"
            label={f.smsMessage.label}
            hint={f.smsMessage.hint}
            placeholder={f.smsMessage.placeholder}
            multiline
            value={input.sms.message}
            onChange={(message) => set("sms", { ...input.sms, message })}
          />
        </>
      );

    case "location":
      return (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <TextInput
            testId="location-latitude"
            label={f.latitude.label}
            hint={errorFor("latitude-invalid") ? undefined : f.latitude.hint}
            placeholder={f.latitude.placeholder}
            value={input.location.latitude}
            onChange={(latitude) => set("location", { ...input.location, latitude })}
            error={errorFor("latitude-invalid")}
          />
          <TextInput
            testId="location-longitude"
            label={f.longitude.label}
            placeholder={f.longitude.placeholder}
            value={input.location.longitude}
            onChange={(longitude) => set("location", { ...input.location, longitude })}
            error={errorFor("longitude-invalid")}
          />
        </div>
      );
  }
}
