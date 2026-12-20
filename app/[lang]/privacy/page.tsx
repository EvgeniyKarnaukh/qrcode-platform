import type { Metadata } from "next";
import { localizedAlternates } from "@/modules/i18n";
import { getLocale } from "@/modules/i18n/server";
import { formatLegalDate, LegalPage } from "@/app/_components/legal-page";
import { site } from "@/app/_lib/site";

export async function generateMetadata(): Promise<Metadata> {
  return {
  title: `Privacy policy | ${site.brandName}`,
  description: `What data ${site.brandName} keeps, why, for how long, and how to get it deleted.`,
  alternates: localizedAlternates(await getLocale(), "/privacy"),
  };
}

export default function PrivacyPage() {
  const { legal } = site;
  return (
    <LegalPage title="Privacy policy" updated={formatLegalDate(site.termsVersion)}>
      <p>
        {legal.name} (company number {legal.croNumber}, {legal.registeredOffice}) is the controller of the personal
        data described here. For any privacy question or request, email{" "}
        <a href={`mailto:${site.supportEmail}`}>{site.supportEmail}</a>.
      </p>

      <h2>Free QR codes</h2>
      <p>
        The free generator works in your browser. What you type into it (a link, Wi-Fi password, contact details) is
        not sent to us and we do not store it.
      </p>

      <h2>What we keep, and why</h2>
      <ul>
        <li>
          <strong>Your email address</strong>, to create your account, send sign-in links and contact you about your
          codes. Legal basis: performing our contract with you.
        </li>
        <li>
          <strong>Your codes</strong>: the destination link, the name you give it, its status and dates. Legal basis:
          contract.
        </li>
        <li>
          <strong>Purchase records</strong>: amount, currency, date, billing country, VAT number if you give one, and
          Stripe&rsquo;s payment references. We never receive your full card number. Legal basis: contract and our
          legal duty to keep accounting records.
        </li>
        <li>
          <strong>Scans of paid codes</strong>: time, approximate country and the device type and browser taken from
          the scanning phone&rsquo;s user agent. We do not store IP addresses and cannot identify the people who scan.
          Legal basis: our legitimate interest in showing you scan statistics and keeping the service secure.
        </li>
        <li>
          <strong>Technical logs</strong> kept by our hosting providers for a short time to run and protect the
          service. Legal basis: legitimate interest.
        </li>
      </ul>

      <h2>Who processes data for us</h2>
      <ul>
        <li>Supabase: database and sign-in, hosted in the EU (Ireland).</li>
        <li>Vercel: hosting of this website.</li>
        <li>Cloudflare: domains, protection and the redirects behind our short links.</li>
        <li>Stripe: payments.</li>
        <li>Resend: sending emails, from the EU (Ireland).</li>
      </ul>
      <p>
        Some of these companies are based in the USA or process data worldwide. Transfers outside the EU rely on the
        EU&ndash;US Data Privacy Framework or the European Commission&rsquo;s standard contractual clauses. We do not
        sell personal data. Only if you allow advertising cookies, Google Ads receives a conversion event (for
        example the order value, without your name or email) so we can measure our ads.
      </p>

      <h2>How long we keep it</h2>
      <ul>
        <li>Account and codes: while your account exists.</li>
        <li>Purchase records: 6 years after the end of the tax year, as Irish tax law requires.</li>
        <li>Scan records: while the code exists in your account.</li>
      </ul>
      <p>
        If you delete your account, your paid codes keep redirecting to their last destination unless you ask us to
        stop them, because people may still scan them from print.
      </p>

      <h2>Cookies</h2>
      <p>
        We use necessary cookies for sign-in and to remember your cookie choices for 12 months. With your consent,
        we may use Google Ads cookies to measure advertising conversions. Analytics and advertising choices can be
        changed at any time using Cookie settings in the footer. Google receives data only after advertising consent
        and when the advertising tag is configured.
      </p>

      <h2>Your rights</h2>
      <p>
        You can ask for a copy of your data, correct it, delete it, restrict or object to its use, or get it in a
        portable format. Email us and we will answer within one month. You can also complain to the Irish Data
        Protection Commission at <a href="https://www.dataprotection.ie">dataprotection.ie</a> or to the authority
        in your country.
      </p>

      <h2>Changes</h2>
      <p>We will publish any change here with a new date and email account holders about important changes.</p>
    </LegalPage>
  );
}
