import "server-only";
import type Stripe from "stripe";
import emailMessages from "@/messages/emails";
import { getUserLanguage } from "@/modules/auth/server";
import { DEFAULT_LOCALE, href, intlLocale, isLocale } from "@/modules/i18n";
import {
  button,
  card,
  emailDocument,
  emailFooter,
  emailFooterText,
  fill,
  formatMoney,
  formatReceiptDate,
  heading,
  html,
  paragraph,
  plainText,
  rows,
} from "@/modules/notifications";
import { supportEmail } from "@/modules/core/server";
import { sendEmail } from "@/modules/notifications/server";
import { renewalReminder } from "../domain/subscriptions.ts";
import { SELLER } from "../domain/receipt.ts";
import { syncSubscription } from "./subscriptions.ts";

/**
 * Codex rule 3: an email before every renewal charge, for companies too.
 * Stripe sends `invoice.upcoming` a few days before a renewal (days set in the Stripe
 * Dashboard: Billing → Subscriptions and emails → Upcoming renewal events).
 * A failed send throws, so the webhook is retried; Resend drops repeats by key.
 */
export async function sendRenewalReminder(invoice: Stripe.Invoice, siteOrigin: string): Promise<"sent" | "skipped"> {
  if (!(invoice.amount_due > 0)) return "skipped";
  if (!invoice.customer_email) {
    console.warn("[billing] renewal reminder skipped: upcoming invoice has no customer email");
    return "skipped";
  }
  const details = invoice.parent?.subscription_details;
  const subscriptionId = typeof details?.subscription === "string" ? details.subscription : details?.subscription?.id;
  if (!subscriptionId) return "skipped";
  const subscription = await syncSubscription(subscriptionId, { email: invoice.customer_email });
  if (!subscription) return "skipped";

  const periodEnd = subscription.currentPeriodEnd ? Math.floor(Date.parse(subscription.currentPeriodEnd) / 1000) : null;
  const plan = renewalReminder({
    subscriptionId,
    status: subscription.status,
    cancelAtPeriodEnd: subscription.cancelAtPeriodEnd,
    amountDue: invoice.amount_due,
    currency: invoice.currency,
    chargeAt: invoice.next_payment_attempt ?? periodEnd,
  });
  const to = invoice.customer_email;
  if (!plan || !to) return "skipped";

  // The language the person reads now; else the one the plan was bought in. Plans from before
  // 2026-12-23 have none: English.
  const bought = details?.metadata?.locale;
  const fallback = isLocale(bought) ? bought : DEFAULT_LOCALE;
  const lang = subscription.userId ? await getUserLanguage(subscription.userId, fallback) : fallback;
  const m = await emailMessages.load(lang);
  const r = m.renewal;
  const locale = lang === DEFAULT_LOCALE ? "en-IE" : intlLocale(lang);
  const values = {
    plan: r.plans[subscription.plan],
    period: r.periods[subscription.period],
    amount: formatMoney(plan.amount, plan.currency, locale),
    date: formatReceiptDate(plan.chargeAt, locale),
  };
  const manageUrl = `${siteOrigin}${href(lang, "/login")}?email=${encodeURIComponent(to)}&next=${encodeURIComponent(href(lang, "/dashboard"))}`;
  const footer = {
    messages: m.common,
    company: SELLER,
    supportEmail: supportEmail(),
    siteUrl: siteOrigin,
    withRefund: false,
  };
  const subject = fill(r.subject, values);
  const intro = fill(r.intro, values);
  const cancel = fill(r.cancel, values);
  const result = await sendEmail({
    to,
    subject,
    replyTo: supportEmail(),
    idempotencyKey: plan.key,
    tags: { type: "renewal", plan: subscription.plan },
    html: emailDocument({
      title: subject,
      preheader: r.preheader,
      brand: m.brand,
      lang,
      body: html(
        heading(r.heading),
        paragraph(intro),
        card(
          rows([
            { label: r.planLabel, value: `${values.plan} (${values.period})` },
            { label: r.amountLabel, value: values.amount, strong: true },
            { label: r.dateLabel, value: values.date },
          ]),
        ),
        paragraph(cancel),
        button(r.cta, manageUrl),
      ),
      footer: emailFooter(footer),
    }),
    text: plainText([r.heading, intro, cancel, `${r.cta}: ${manageUrl}`, emailFooterText(footer)]),
  });
  return result.state === "sent" ? "sent" : "skipped";
}
