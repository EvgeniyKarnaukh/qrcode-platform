import { seoMetadata, SeoJsonLd } from "@/app/_lib/seo";
import Link from "next/link";
import { getHref } from "@/modules/i18n/server";
import { formatLegalDate, LegalPage } from "@/app/_components/legal-page";
import {calendarEnabled} from "@/modules/connections/server";
import { site } from "@/app/_lib/site";

export function generateMetadata() {
  return seoMetadata("/privacy");
}

export default async function PrivacyPage() {
  const to = await getHref();
  const { legal } = site;
  const google=calendarEnabled("google"),outlook=calendarEnabled("microsoft");
  const calendars=google||outlook;
  return (
    <LegalPage title="Privacy policy" updated={formatLegalDate(site.privacyVersion)}>
      <SeoJsonLd path="/privacy" />
      <p>
        {legal.name} (company number {legal.croNumber}, {legal.registeredOffice}) is the controller of the personal
        data described here. For any privacy question or request, write to{" "}
        <a href="#contact">our support address</a>.
      </p>

      <h2 data-testid="legal-heading" id="free-qr-codes">Free QR codes</h2>
      <p>
        The free generator works in your browser. What you type into it (a link, Wi-Fi password, contact details) is
        not sent to us and we do not store it.
      </p>

      <h2 data-testid="legal-heading" id="what-we-keep-and-why">What we keep, and why</h2>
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
          <strong>Hosted pages</strong>: what you put on a contact card, Wi-Fi, text or similar page, or on the page about your business, including photos and logos you upload. It is shown to anyone who scans the code. We remove the place and time that phones save inside photos. Legal basis: contract.
        </li>
        <li><strong>Connections</strong>: the services you connect, their addresses and access keys, which we store encrypted. Legal basis: contract.</li>
        <li>
          <strong>Subscriptions</strong>: plan, billing period, status, renewal dates and Stripe&rsquo;s customer and
          subscription references. Legal basis: contract and our duty to keep accounting records.
        </li>
        <li>
          <strong>Cancellations</strong>: the name and email you give, the contract, the date and time, and, if you
          cancel without signing in, a scrambled form of your IP address that stops abuse of the form. Legal basis:
          our legal duty to accept and confirm cancellations.
        </li>
        <li>
          <strong>Teams and clients</strong>: the email and role of each person invited to an account, when they
          joined, client names and contact emails used to group codes, and the email a code is offered to when it is
          transferred (the offer lapses after 14 days). We process this for the account holder, as described below.
        </li>
        <li>
          <strong>API</strong>: a fingerprint (hash) of each API key, never the key itself, with its name, its first
          characters and when it was last used; the number of requests per day; request keys that stop a request
          from running twice; the addresses of webhooks you add and their signing secrets. Legal basis: contract.
        </li>
        <li>
          <strong>Review request</strong>: about a week after your first purchase we may give Trustpilot your name,
          email address and a purchase reference, so that it emails you once and asks for a review. You can say no
          with a tick before you pay, or write to us at any time. Everyone who does not say no is asked, happy or not.
          Legal basis: our legitimate interest in honest reviews.
        </li>
        <li>
          <strong>Technical logs</strong> kept by our hosting providers for a short time to run and protect the
          service. Legal basis: legitimate interest.
        </li>
      </ul>
      <p>
        When a business puts other people&rsquo;s personal data into its account, such as team members&rsquo; emails
        or an employee&rsquo;s contact card, that business is the controller and we process the data for it under our{" "}
        <Link href={to("/dpa")}>data processing agreement</Link>.
      </p>

      {calendars&&<>
        <h2 data-testid="legal-heading" id="connected-calendar">Your connected calendar</h2>
        <p>If you connect {google&&outlook?"a Google or Outlook calendar":google?"a Google calendar":"an Outlook calendar"}, we use it only for the booking button on your page. We read the names of your calendars, so you can choose one, and the times when you are busy, so nobody books a time that is taken. We do not read titles, descriptions or guests of your events. We add the bookings made on your page and change or remove those same bookings. We keep busy times for up to 60 seconds. We store the access key encrypted until you disconnect; then we delete it and cancel the access.</p>
        <p>We do not sell this data, use it for advertising, or use it to train artificial intelligence. Nobody here reads it, unless you ask us for help and agree, or security or the law requires it.</p>
        {google&&<p>The use of information received from Google Workspace scopes will adhere to the <a href="https://developers.google.com/terms/api-services-user-data-policy">Google User Data Policy</a>, including the Limited Use requirements.</p>}
      </>}
      <h2 data-testid="legal-heading" id="business-requests">If you write to a business through one of our pages</h2>
      <p>The business named on the page receives your request and decides how it is used. It is the controller; we pass the request on and store it for the business. We process your name, your phone number or email address, your message, a preferred date if you give one, the page and the time. To stop abuse of the form we keep a scrambled form of your IP address for up to 24 hours; legal basis: our legitimate interest in keeping the form safe. We delete a request after 24 months at the latest, or earlier when the business deletes it. If the business has connected another service, such as a CRM, the request is sent there on its instruction. To see, correct or delete your request, write to the business first. If it does not answer, write to us and we will help. A page opened by a scan sets no cookies and has no analytics.</p>

      {calendars&&<p>If you book a time, we also process the service, day and time you chose, and send you an email with a link to change or cancel. The booking is written into the calendar of the business. We delete it 24 months after the visit at the latest.</p>}
      <h2 data-testid="legal-heading" id="processors">Who processes data for us</h2>
      <ul>
        <li>Supabase: database and sign-in, hosted in the EU (Ireland).</li>
        <li>Vercel: hosting of this website.</li>
        <li>Cloudflare: domains, protection, the redirects behind our short links and storage of the logos you upload.</li>
        <li>
          Stripe: payments. For a purchase sold through Link, a service of Stripe, Stripe is the seller for the payment
          and uses your payment data under its own <a href="https://stripe.com/privacy">privacy policy</a>. You can ask
          Stripe to delete that data; your account with us and your codes stay.
        </li>
        <li>Resend: sending emails, from the EU (Ireland).</li>
        <li>
          Trustpilot (Denmark): sending the review request. It never gets anything you put into your codes. If you write a review, Trustpilot handles it under its own
          privacy policy.
        </li>
        <li>Google: checking the links in codes against lists of harmful sites (only the link is sent).</li>
        <li>Google Ireland Limited: Google Analytics, only if you give analytics consent, to understand how visitors find and use our site.</li>
      </ul>
      <p>
        Some of these companies are based in the USA or process data worldwide. Transfers outside the EU rely on the
        EU&ndash;US Data Privacy Framework or the European Commission&rsquo;s standard contractual clauses. We do not
        sell personal data. Only if you allow advertising cookies, Google Ads receives a conversion event (for
        example the order value, without your name or email) so we can measure our ads.
      </p>

      <h2 data-testid="legal-heading" id="how-long-we-keep-it">How long we keep it</h2>
      <ul>
        <li>Account and codes: while your account exists.</li>
        <li>Purchase and cancellation records: 6 years after the end of the tax year, as Irish tax law requires.</li>
        <li>Scan records: while the code exists in your account.</li>
        <li>
          The fact that we asked you for a review: a scrambled form of your email address, so that we never ask twice.
        </li>
        <li>Logos you upload: while a design uses them, then up to 31 days.</li>
        <li>Requests sent through a contact form: up to 24 months, or until the account holder deletes them.</li>
        <li>Photos and logos on your pages: while a page uses them, then up to 31 days.</li>
        <li>Connections: until you disconnect them or delete your account.</li>
        <li>
          Team members, invitations, code transfer offers, clients, API keys, API request counts and webhooks: while
          the account exists, or until you remove them.
        </li>
      </ul>
      <p>
        If you delete your account, your paid codes keep redirecting to their last destination unless you ask us to
        stop them, because people may still scan them from print.
      </p>

      <h2 data-testid="legal-heading" id="cookies">Cookies</h2>
      <p>
        We use only the cookies below. Necessary cookies need no consent because the site cannot work without them.
        You can change your analytics and advertising choice at any time with Cookie settings in the footer. We
        use analytics cookies only when you agree. We measure page views, sign-ups, free downloads and purchases
        (including the amount and product, not your name or email). We save the first and latest promotion source
        with your order only if you agreed to analytics. Your answer to “How did you find us?” is voluntary and
        stays with us, not Google. We never use analytics on a page opened by scanning a paid QR code.
      </p>
      <ul>
        <li>
          <strong>sb-&hellip;-auth-token</strong> (necessary, set by Supabase): keeps you signed in. Up to 400 days;
          removed when you sign out. While a sign-in link is being used, a second cookie,{" "}
          <strong>sb-&hellip;-auth-token-code-verifier</strong>, protects the link from being used by someone else.
        </li>
        <li>
          <strong>ltqr_account</strong> (necessary): remembers which team account you are working in, if you belong to
          more than one. 12 months.
        </li>
        <li>
          <strong>ltqr_consent</strong> (necessary): remembers your cookie choice. Six months.
        </li>
        <li><strong>_ga</strong> and <strong>_ga_5QTELFDW1D</strong> (analytics, only with consent, set by Google): measure how visitors use the site. 180 days.</li>
        <li><strong>ltqr_source</strong> (analytics, only with consent): remembers the first and most recent source of a visit, for 90 days.</li>
        <li>
          <strong>Google Ads cookies</strong> (advertising, only with your consent, set by Google): measure whether
          our ads led to a sign-up or purchase. Google receives data only after advertising consent and when the
          advertising tag is configured. Lifetimes are set by Google, up to 13 months.
        </li>
      </ul>
      <p>
        Only with analytics or advertising consent, after a purchase we store one small note in your browser&rsquo;s local
        storage with a scrambled payment reference, so the same purchase is not reported to Google twice.
      </p>
      <p>
        When you go to payment for a code, your browser keeps a copy of what you typed in that tab&rsquo;s session
        storage, so that canceling the payment does not lose it. The copy stays in your browser and is deleted after
        the purchase or when you close the tab.
      </p>

      <h2 data-testid="legal-heading" id="breaches">If something goes wrong</h2>
      <p>
        If a security incident puts your personal data at risk, we report it to the Irish Data Protection Commission
        within 72 hours of becoming aware, as the GDPR requires. If the risk to you is high, we also tell you
        directly by email without undue delay, with what happened, what it means for you and what we are doing.
      </p>

      <h2 data-testid="legal-heading" id="your-rights">Your rights</h2>
      <p>
        You can ask for a copy of your data, correct it, delete it, restrict or object to its use, or get it in a
        portable format. Email us and we will answer within one month. You can also complain to the Irish Data
        Protection Commission at <a href="https://www.dataprotection.ie">dataprotection.ie</a> or to the authority
        in your country.
      </p>

      <h2 data-testid="legal-heading" id="changes">Changes</h2>
      <p>We will publish any change here with a new date and email account holders about important changes.</p>
    </LegalPage>
  );
}
