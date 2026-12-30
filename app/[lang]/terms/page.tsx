import { seoMetadata, SeoJsonLd } from "@/app/_lib/seo";
import Link from "next/link";
import { getHref } from "@/modules/i18n/server";
import { formatLegalDate, LegalPage } from "@/app/_components/legal-page";
import { site } from "@/app/_lib/site";

export function generateMetadata() {
  return seoMetadata("/terms");
}

export default async function TermsPage() {
  const to = await getHref();
  const { legal } = site;
  const email = <a href="#contact">our support address</a>;
  return (
    <LegalPage title="Terms of service" updated={formatLegalDate(site.termsVersion)}>
      <SeoJsonLd path="/terms" />
      <p>
        These terms are an agreement between you and {legal.name} (&ldquo;we&rdquo;, &ldquo;us&rdquo;), a company
        registered in Ireland under number {legal.croNumber}, VAT {legal.vatNumber}, registered office{" "}
        {legal.registeredOffice}. They apply when you use {site.brandName} at {site.url.replace("https://", "")}, our
        API and the short links we print in codes. Questions: {email}.
      </p>

      <h2 data-testid="legal-heading" id="offer">1. What we offer</h2>
      <ul>
        <li>
          <strong>Free QR codes.</strong> The free generator makes static codes in your browser. The content goes
          straight into the code, so these codes do not depend on us and work even if this site disappears.
        </li>
        <li>
          <strong>Permanent codes.</strong> For a one-time payment you get a dynamic code. It holds a short link on
          our domain, and you can change where that link leads at any time from your dashboard.
        </li>
        <li>
          <strong>Packs.</strong> A pack of 10 or 50 codes adds credits to your account. One credit makes one
          permanent code. Credits never expire.
        </li>
        <li>
          <strong>Hosted pages.</strong> A permanent code can open a page that we host for you: a contact card, Wi-Fi details, a text, or a page about your business with a picture, buttons and opening hours. What you put on it is shown to anyone who scans the code. The page is part of the code and costs nothing extra.
        </li>
        <li>
          <strong>Business and Agency plans.</strong> Subscriptions that add tools on top of permanent codes: included
          codes every month, team members, client workspaces, advanced statistics and, on Agency, the API. The
          current tools and limits of each plan are listed on the <Link href={to("/pricing")}>pricing page</Link>.
        </li>
        <li>
          <strong>Your own domain.</strong> With Business and Agency, your codes can show an address on a domain you
          own, for example go.brand.com, instead of ltqr.net. Section 2 explains what that address depends on.
        </li>
        <li><strong>Contact form, booking button and connections.</strong> With Business and Agency, your page can have a contact form and a button to your booking service, and we can pass requests on to services you connect, such as Zapier or Make.</li>
      </ul>

      <h2 data-testid="legal-heading" id="promise">2. Our promise</h2>
      <p>
        A paid code keeps working even if you never pay us again. A permanent code has no expiry date. Moving a code
        to the archive only hides it in your dashboard, and ending a subscription only switches off the plan&rsquo;s
        tools: in both cases the code keeps redirecting to its last destination.
      </p>
      <p>A paid code stops redirecting only in these cases:</p>
      <ul>
        <li>
          the payment for that code was refunded in full, by us or by Link (section 3), as the{" "}
          <Link href={to("/refund-policy")}>refund policy</Link> explains;
        </li>
        <li>
          the payment is disputed with your bank (chargeback). The code is paused while the dispute is open and comes
          back if it is resolved in our favour;
        </li>
        <li>we block the code for abuse under section 9.</li>
      </ul>
      <p>
        <strong>Codes with your own domain.</strong> Every code always has its ltqr.net address, and this promise
        covers it in full. An address on your own domain also depends on you: it opens only while you own the domain
        and keep the DNS record we show you. If the domain expires, or the record is changed or removed, codes printed
        with that address stop opening there and we cannot fix that. If you disconnect the domain from your account,
        they stop opening there too. Ending your plan does not disconnect it.
      </p>
      <p>
        We intend to run this service for the long term. If we ever have to stop, we will tell you at least 12 months
        in advance, keep every paid code redirecting to its last destination for that time, and do our best to hand
        the short link domain to a party that keeps the codes working.
      </p>

      <h2 data-testid="legal-heading" id="prices">3. Prices and payment</h2>
      <p>
        Prices are shown in euro and include VAT or the sales tax of your country, where one is due. Payments are
        processed by Stripe; we never see your full card number. A receipt is available after every payment. If you
        enter a valid VAT number for a business purchase, VAT is handled as the law requires.
      </p>
      <p>
        <strong>Purchases sold through Link.</strong> If the payment page says that your purchase is sold through
        Link, then Link, a service of Stripe, is the seller for the payment. Link charges and pays the tax, sends you
        the receipt and the tax invoice, and handles questions about the payment. Your card statement shows
        LINK.COM*. The payment page may show the price in your own currency before you pay. The terms shown by Link
        on that page apply to the payment.
      </p>
      <p>
        We make and run the codes and plans in every case. Everything we promise on this page, including section 2,
        is our own obligation to you, whoever sold the purchase. For questions about a code or a plan, write to us.
      </p>
      <p>
        <strong>Purchases sold by us.</strong> If the payment page does not mention Link as the seller, or you pay an
        invoice by bank transfer, {legal.name} is the seller and issues the VAT invoice.
      </p>

      <h2 data-testid="legal-heading" id="subscriptions">4. Subscriptions</h2>
      <ul>
        <li>
          <strong>Renewal.</strong> A Business or Agency plan renews automatically every month or every year, as you
          chose, until you cancel. We charge the payment method you gave at the start of each period.
        </li>
        <li>
          <strong>Cancel any time.</strong> You can cancel at any time on the page of your plan (My codes, account
          menu, your plan), with one confirmation. A plan sold through Link can also be cancelled in your Link account. The plan
          stays on until the end of the period you paid for and then ends. We do not refund the rest of a period you
          cancel, except under section 5 and the refund policy.
        </li>
        <li>
          <strong>What ends with the plan.</strong> Team access, client workspaces, the API and the other plan
          tools. Your codes keep redirecting, and you can still change where they lead. A domain you have connected stays
          connected, but you cannot add new ones. The contact form and the booking button disappear from your pages, and connections pause. The pages themselves stay. Requests you already received stay in your account, where you can read, download and delete them.
        </li>
        <li>
          <strong>Included codes.</strong> Each paid period adds the included codes to your account as credits. They
          never expire and stay yours after the plan ends. A yearly plan adds 12 months of credits at once.
        </li>
        <li>
          <strong>Failed payments.</strong> If a renewal fails, Stripe retries the card for a while and the tools stay
          on. If it still fails, the plan ends and the tools switch off. A failed payment never stops a code.
        </li>
        <li>
          <strong>Deleting your Link data.</strong> If you ask Link or Stripe to delete your data, they end a plan
          sold through Link. Your account with us, your codes and your credits stay.
        </li>
        <li>
          <strong>Price changes.</strong> We tell you by email at least 30 days before a new price applies to your
          plan. It starts at your next renewal after that notice, and you can cancel before it does.
        </li>
        <li>
          <strong>Changing plans.</strong> You can switch between plans and periods on the page of your plan. Stripe shows the
          amount before you confirm.
        </li>
      </ul>

      <h2 data-testid="legal-heading" id="withdrawal">5. Delivery and your right of withdrawal</h2>
      <p>
        <strong>Codes and packs.</strong> A code is delivered right after payment, on screen and in your dashboard,
        and pack credits are added to your account at once. Before paying, you ask us to deliver immediately and
        confirm that you know the 14-day statutory right of withdrawal for digital content ends for each code when
        it is made. Within 14 days of buying a pack, a consumer can still cancel for the credits not yet used: we
        refund them at the pack&rsquo;s price per code and remove them.
      </p>
      <p>
        <strong>Subscriptions.</strong> If you are a consumer, you can cancel a new subscription within 14 days of
        starting it. At checkout you asked us to start the plan at once, so you pay for what you used and we refund
        the rest. What you used is the larger of two shares: the days you had the plan, or the included codes you
        made. For example, a yearly Business plan costs &euro;290 and includes 24 codes. If you cancel after 3 days
        and made 2 codes, you pay for 2 of 24 codes, &euro;24.17, and get &euro;265.83 back. Codes you already made
        stay yours and keep working; included codes you have not used are removed.
      </p>
      <p>
        <strong>How to cancel.</strong> Press &ldquo;Cancel contract here&rdquo; on the page of your plan or on the
        receipt of your pack. Without signing in, use <Link href={to("/cancel")}>the same button</Link> at the bottom
        of every page. You can also write to {email}. We confirm by email at once, with the date and time. If the
        last of the 14 days is a weekend or a public holiday in Ireland, you have until the next working day. The
        money goes back to the payment method you used within 14 days of your cancellation.
      </p>
      <p>
        If a code does not work because of a fault on our side, the <Link href={to("/refund-policy")}>refund policy</Link>{" "}
        applies. Nothing in these terms limits your rights as a consumer under the law of the country where you live.
      </p>

      <h2 data-testid="legal-heading" id="teams">6. Teams and client workspaces</h2>
      <p>
        The person who pays for the plan holds the account. They can invite team members, give them a role (admin,
        editor or viewer) and remove them at any time. Members act on the account holder&rsquo;s behalf, and the
        account holder is responsible for what members do with the account&rsquo;s codes. Team access works only
        while the plan includes it and only for the number of seats the plan allows.
      </p>
      <p>
        On the Agency plan you can group codes by client. On any plan you can transfer a code to someone
        else&rsquo;s account: once they accept, the code, its statistics and our promise belong to them, and you can
        no longer change it. A refund or chargeback of the original payment still stops it, as section 2 says.
      </p>

      <h2 data-testid="legal-heading" id="api">7. API</h2>
      <ul>
        <li>
          Keep your API keys secret. Anything done with your key counts as done by you. If a key leaks, revoke it in
          your dashboard at once.
        </li>
        <li>
          Use the API within your plan&rsquo;s daily limit and the documented rate limits. We may slow down or
          refuse requests that put the service at risk.
        </li>
        <li>
          Version 1 of the API stays stable. If we ever have to make a change that breaks working integrations, we
          will announce it at least 6 months in advance on the <Link href={to("/developers")}>developer page</Link> and by
          email. The only exception is a change needed to close a security hole: then we tell you as soon as we
          can and keep the change as small as possible.
        </li>
        <li>
          Reselling API access or offering our codes under your own brand to third parties needs a separate partner
          agreement. Managing codes for your own clients is fine.
        </li>
      </ul>

      <h2 data-testid="legal-heading" id="support">8. Support</h2>
      <p>
        A person reads every message to {email} and replies within 2 working days, Monday to Friday, Irish time.
        Reports of harmful codes are checked within 24 hours, every day. Every customer gets the same promise. Two
        kinds of message always come first, whoever sends them: a report of a harmful code, and a paid code that
        does not open. After those, Business and Agency customers are answered first.
      </p>

      <h2 data-testid="legal-heading" id="acceptable-use">9. Acceptable use</h2>
      <p>You may not use our codes, hosted pages, short links or API for:</p>
      <ul>
        <li>phishing, malware, scams or anything that tricks people into giving money or data;</li>
        <li>a page that pretends to be another person, company, bank or public body;</li>
        <li>asking visitors, on a page or in a form, for passwords, card or bank details, or copies of identity documents;</li>
        <li>content that is illegal in Ireland or the EU, including content that infringes other people&rsquo;s rights;</li>
        <li>spam, or hiding the real destination of a link to get around another service&rsquo;s rules;</li>
        <li>overloading or probing our systems, or getting around plan limits.</li>
      </ul>
      <p>
        If we see such use or receive a credible report, we may block the code or the API key at once to protect the
        people who scan it. We will tell you why by email and unblock it if it was a mistake. We do not refund codes
        blocked for abuse.
      </p>

      <h2 data-testid="legal-heading" id="account">10. Your account</h2>
      <p>
        You sign in with a one-time link sent to your email; there is no password. Keep access to that mailbox safe,
        because whoever controls it can change your codes. If you lose access, write to us from another address and we
        will help after checking that the codes are yours.
      </p>

      <h2 data-testid="legal-heading" id="content">11. Your content and personal data</h2>
      <p>
        You are responsible for the destinations and hosted pages of your codes. You keep all rights to your content
        and give us only the permission we need to run the redirect, show hosted pages and show your codes in your
        dashboard.
      </p>
      <p>You decide what happens to requests sent through your contact form. You are the one who must answer them, use them only for the purpose people wrote to you for, and respect data protection law. We keep each request for up to 24 months, unless you delete it earlier. A service you connect receives requests on your instruction; your agreement with that service covers what it does with them.</p>
      <p>
        If you use the service for a business and put other people&rsquo;s personal data into it, for example team
        members&rsquo; emails or a contact card of an employee, we process that data for you under our{" "}
        <Link href={to("/dpa")}>data processing agreement</Link>, which is part of these terms. How we handle our own
        customers&rsquo; data is described in the <Link href={to("/privacy")}>privacy policy</Link>.
      </p>

      <h2 data-testid="legal-heading" id="liability">12. Availability and liability</h2>
      <p>
        We run redirects on a global network so that a code opens even when this website is down, but no online
        service can promise zero interruptions. To the extent the law allows, our total liability to you for any
        claim is limited to the amount you paid for our service in the 12 months before the claim. We are not liable for indirect
        losses such as lost profit. These limits do not apply where the law forbids them, for example for death or
        personal injury caused by negligence, or for fraud.
      </p>

      <h2 data-testid="legal-heading" id="changes">13. Changes to these terms</h2>
      <p>
        We may update these terms. We will publish the new version here with a new date and, for changes that matter
        to paying customers, email you at least 30 days in advance. A change never takes away the promise in section
        2 for codes you already have.
      </p>

      <h2 data-testid="legal-heading" id="law">14. Law and disputes</h2>
      <p>
        These terms are governed by Irish law. If you are a consumer, you can also rely on the mandatory consumer
        protection of the country where you live and bring a claim there. Please write to us first; most problems are
        solved by email.
      </p>
    </LegalPage>
  );
}
