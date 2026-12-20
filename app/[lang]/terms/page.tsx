import type { Metadata } from "next";
import { localizedAlternates } from "@/modules/i18n";
import { getLocale } from "@/modules/i18n/server";
import Link from "next/link";
import { formatLegalDate, LegalPage } from "@/app/_components/legal-page";
import { site } from "@/app/_lib/site";

export async function generateMetadata(): Promise<Metadata> {
  return {
  title: `Terms of service | ${site.brandName}`,
  description: `The terms for using ${site.brandName}: free QR codes, permanent codes and what we promise.`,
  alternates: localizedAlternates(await getLocale(), "/terms"),
  };
}

export default function TermsPage() {
  const { legal } = site;
  return (
    <LegalPage title="Terms of service" updated={formatLegalDate(site.termsVersion)}>
      <p>
        These terms are an agreement between you and {legal.name} (&ldquo;we&rdquo;, &ldquo;us&rdquo;), a company
        registered in Ireland under number {legal.croNumber}, VAT {legal.vatNumber}, registered office{" "}
        {legal.registeredOffice}. They apply when you use {site.brandName} at {site.url.replace("https://", "")} and
        the short links we print in codes. Questions: <a href={`mailto:${site.supportEmail}`}>{site.supportEmail}</a>.
      </p>

      <h2>1. What we offer</h2>
      <ul>
        <li>
          <strong>Free QR codes.</strong> The free generator makes static codes in your browser. The content goes
          straight into the code, so these codes do not depend on us and work even if this site disappears.
        </li>
        <li>
          <strong>Permanent codes.</strong> For a one-time payment you get a dynamic code. It holds a short link on
          our domain, and you can change where that link leads at any time from your dashboard.
        </li>
      </ul>

      <h2>2. Our promise</h2>
      <p>
        A paid code keeps working even if you never pay us again. There is no subscription and no expiry date. Moving
        a code to the archive only hides it in your dashboard; the code keeps redirecting to its last destination.
      </p>
      <p>A paid code stops redirecting only in these cases:</p>
      <ul>
        <li>we refunded the payment under our refund policy;</li>
        <li>
          the payment is disputed with your bank (chargeback). The code is paused while the dispute is open and comes
          back if it is resolved in our favour;
        </li>
        <li>we block the code for abuse under section 5.</li>
      </ul>
      <p>
        We intend to run this service for the long term. If we ever have to stop, we will tell you at least 12 months
        in advance, keep every paid code redirecting to its last destination for that time, and do our best to hand
        the short link domain to a party that keeps the codes working.
      </p>

      <h2>3. Prices and payment</h2>
      <p>
        Prices are shown in euro and include VAT. Payments are processed by Stripe; we never see your full card
        number. A receipt is available from Stripe after payment. If you enter a valid EU VAT number for a business
        purchase, VAT is handled as the law requires.
      </p>

      <h2>4. Delivery and your right of withdrawal</h2>
      <p>
        Your code is delivered right after payment, on screen and in your dashboard. Before paying, you ask us to
        deliver it immediately and confirm that you know this ends the 14-day statutory right of withdrawal for
        digital content once delivery starts. If a code does not work because of a fault on our side, the{" "}
        <Link href="/refund-policy">refund policy</Link> applies. Nothing in these terms limits your rights as a
        consumer under the law of the country where you live.
      </p>

      <h2>5. Acceptable use</h2>
      <p>You may not use our codes or short links for:</p>
      <ul>
        <li>phishing, malware, scams or anything that tricks people into giving money or data;</li>
        <li>content that is illegal in Ireland or the EU, including content that infringes other people&rsquo;s rights;</li>
        <li>spam, or hiding the real destination of a link to get around another service&rsquo;s rules.</li>
      </ul>
      <p>
        If we see such use or receive a credible report, we may block the code at once to protect the people who scan
        it. We will tell you why by email and unblock the code if it was a mistake. We do not refund codes blocked for
        abuse.
      </p>

      <h2>6. Your account</h2>
      <p>
        You sign in with a one-time link sent to your email; there is no password. Keep access to that mailbox safe,
        because whoever controls it can change your codes. If you lose access, write to us from another address and we
        will help after checking that the codes are yours.
      </p>

      <h2>7. Your content</h2>
      <p>
        You are responsible for the destinations of your codes. You keep all rights to your content and give us only
        the permission we need to run the redirect and show your codes in your dashboard.
      </p>

      <h2>8. Availability and liability</h2>
      <p>
        We run redirects on a global network so that a code opens even when this website is down, but no online
        service can promise zero interruptions. To the extent the law allows, our total liability to you for any
        claim is limited to the amount you paid us in the 12 months before the claim. We are not liable for indirect
        losses such as lost profit. These limits do not apply where the law forbids them, for example for death or
        personal injury caused by negligence, or for fraud.
      </p>

      <h2>9. Changes to these terms</h2>
      <p>
        We may update these terms. We will publish the new version here with a new date and, for changes that matter
        to paying customers, email you in advance. A change never takes away the promise in section 2 for codes you
        already bought.
      </p>

      <h2>10. Law and disputes</h2>
      <p>
        These terms are governed by Irish law. If you are a consumer, you can also rely on the mandatory consumer
        protection of the country where you live and bring a claim there. Please write to us first; most problems are
        solved by email.
      </p>
    </LegalPage>
  );
}
