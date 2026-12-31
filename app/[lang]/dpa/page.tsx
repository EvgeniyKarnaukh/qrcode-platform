import { seoMetadata, SeoJsonLd } from "@/app/_lib/seo";
import Link from "next/link";
import { getHref } from "@/modules/i18n/server";
import { formatLegalDate, LegalPage } from "@/app/_components/legal-page";
import {calendarEnabled} from "@/modules/connections/server";
import { site } from "@/app/_lib/site";

export function generateMetadata() {
  return seoMetadata("/dpa");
}

export default async function DpaPage() {
  const to = await getHref();
  const { legal } = site;
  const calendars=calendarEnabled("google")||calendarEnabled("microsoft");
  const email = <a href="#contact">our support address</a>;
  return (
    <LegalPage title="Data processing agreement" updated={formatLegalDate(site.termsVersion)}>
      <SeoJsonLd path="/dpa" />
      <p>
        This agreement is part of our <Link href={to("/terms")}>terms of service</Link>. It applies when you use{" "}
        {site.brandName} for a business and put other people&rsquo;s personal data into your account. For that data
        you (&ldquo;the customer&rdquo;) are the controller and {legal.name}, company number {legal.croNumber},{" "}
        {legal.registeredOffice} (&ldquo;we&rdquo;) is the processor, as Article 28 of the GDPR requires. You accept
        it by using the service; no signature is needed. If you need a signed copy, write to {email}.
      </p>

      <h2 data-testid="legal-heading" id="what-we-process">1. What we process</h2>
      <ul>
        <li>
          <strong>Purpose:</strong> running your account: storing and showing your codes, hosted pages and scan
          statistics, receiving, storing and passing on requests from your contact forms{calendars?", taking bookings into the calendar you connect":""}, giving your team access, sending invitations, and serving your API and webhooks.
        </li>
        <li>
          <strong>Data:</strong> names, emails, phone numbers, job titles, addresses and other details you put into
          contact cards and other hosted pages; team members&rsquo; and invited people&rsquo;s emails and roles; client
          names; any personal data inside links you set; what visitors send through your contact form: name, phone number or email address, message, preferred date, and the time and page{calendars?", and bookings: name, email address, service and time":""}.
        </li>
        <li>
          <strong>People concerned:</strong> your employees, team members, clients and their contacts, and anyone whose
          details you put into a code, and visitors who write to you through your page.
        </li>
        <li>
          <strong>Duration:</strong> for as long as you use the service, and then until deletion under section 7. Requests from contact forms are deleted after 24 months at the latest, or when you delete them.
        </li>
      </ul>
      <p>Do not put special categories of data (such as health data) into codes or hosted pages, or ask for it in a form.</p>

      <h2 data-testid="legal-heading" id="your-instructions">2. Your instructions</h2>
      <p>
        We process the data only to provide the service as described in the terms and as you set it up in your
        account. Using the dashboard or the API is your instruction. If we think an instruction breaks data
        protection law, we will tell you. If EU or Irish law requires us to process data otherwise, we will tell you
        first unless the law forbids it.
      </p>
      <p>Connecting another service, such as Zapier, Make or your CRM{calendars?", or your calendar":""}, is an instruction to send requests there. That service works for you, not for us. It is not our sub-processor, and your own agreement with it applies.</p>

      <h2 data-testid="legal-heading" id="confidentiality-and-security">3. Confidentiality and security</h2>
      <p>
        Only people who need it to run the service can access the data, and they are bound to confidentiality. We
        protect the data with measures that fit the risk, including:
      </p>
      <ul>
        <li>encryption in transit (HTTPS only) and at rest by our hosting providers;</li>
        <li>row-level access rules in the database, so each account reads only its own data;</li>
        <li>sign-in by one-time email links, with no passwords to steal; API keys stored only as hashes;</li>
        <li>least-privilege access for staff, and server-side checks of every team role;</li>
        <li>monitoring of the service with alerts to us.</li>
      </ul>

      <h2 data-testid="legal-heading" id="sub-processors">4. Sub-processors</h2>
      <p>
        You allow us to use the sub-processors listed in our <Link href={to("/privacy#processors")}>privacy policy</Link>.
        We bind each of them to data protection terms at least as strict as these. We will announce a new
        sub-processor on that page and by email at least 30 days before it starts. If we must replace one at once
        because it fails or stops its service, we tell you as soon as we can, within 7 days, and your right to
        object below still applies. If you object for a good reason
        and we cannot solve it, you may end your plan and we refund the unused part of the period you paid for.
      </p>

      <h2 data-testid="legal-heading" id="transfers-outside-the-eu">5. Transfers outside the EU</h2>
      <p>
        Our database is in the EU (Ireland). Where a sub-processor handles data outside the EU, the transfer relies on
        the EU&ndash;US Data Privacy Framework or the European Commission&rsquo;s standard contractual clauses.
      </p>

      <h2 data-testid="legal-heading" id="helping-you">6. Helping you</h2>
      <ul>
        <li>
          <strong>Requests from people.</strong> Most data can be viewed, changed or exported by you in the dashboard. If a request reaches us directly, we pass it to you and help you answer it.
        </li>
        <li>
          <strong>Breaches.</strong> We tell you without undue delay, and within 48 hours of becoming aware, of a
          personal data breach that affects your data, with what we know and what we are doing. This leaves you time
          for the 72-hour report to the data protection authority that the GDPR asks of you. If we do not yet know
          everything, we send what we know and add the rest as we learn it.
        </li>
        <li>
          <strong>Assessments and authorities.</strong> We give you the information you reasonably need for an impact
          assessment or a question from a data protection authority.
        </li>
      </ul>

      <h2 data-testid="legal-heading" id="when-you-leave">7. When you leave</h2>
      <p>
        You can export your codes at any time. When you ask us at {email} to delete your account, we delete the
        personal data we process for you within 30 days, except what the law requires us to keep. Copies in backups
        are overwritten within a further 30 days. Paid codes keep redirecting unless you ask us to stop them, and the hosted pages of codes that keep working stay public until you do.
      </p>

      <h2 data-testid="legal-heading" id="audits">8. Audits</h2>
      <p>
        We make available the information needed to show that we meet this agreement. If that is not enough, you may
        audit us once a year, or after a breach, with 30 days&rsquo; notice, at your cost, through an independent
        auditor bound to confidentiality.
      </p>

      <h2 data-testid="legal-heading" id="liability-and-precedence">9. Liability and precedence</h2>
      <p>
        The liability terms in our terms of service apply to this agreement, except where data protection law does not
        allow it. If this agreement and the terms differ on personal data, this agreement wins.
      </p>
    </LegalPage>
  );
}
