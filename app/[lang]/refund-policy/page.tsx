import { seoMetadata, SeoJsonLd } from "@/app/_lib/seo";
import Link from "next/link";
import { getHref } from "@/modules/i18n/server";
import { formatLegalDate, LegalPage } from "@/app/_components/legal-page";
import { site } from "@/app/_lib/site";

export function generateMetadata() {
  return seoMetadata("/refund-policy");
}

export default async function RefundPolicyPage() {
  const to = await getHref();
  return (
    <LegalPage title="Refund policy" updated={formatLegalDate(site.refundPolicyVersion)}>
      <SeoJsonLd path="/refund-policy" />
      <p>
        <strong>
          If your code does not work because of a fault on our side and we cannot fix it, you get your money back.
        </strong>
      </p>

      <h2 data-testid="legal-heading" id="when-we-refund">When we refund</h2>
      <p>
        Tell us about the problem at <a href="#contact">our support address</a>, with the email
        you paid with and the short link of the code. If the code does not open because of a fault on our side and we
        cannot fix it within 5 working days of your report, we refund the full amount, at any time after purchase.
      </p>

      <h2 data-testid="legal-heading" id="when-we-do-not-refund">When we do not refund</h2>
      <p>
        Your code is delivered the moment you pay, so we do not refund for a change of mind. Most problems do not need
        a refund anyway:
      </p>
      <ul>
        <li>a wrong or broken destination link: change it in your dashboard, the printed code stays the same;</li>
        <li>a website you link to is down: the code still works and will open it again once it is back;</li>
        <li>a code blocked for abuse under section 9 of the <Link href={to("/terms")}>terms</Link>.</li>
      </ul>

      <h2 data-testid="legal-heading" id="purchases-sold-through-link">Purchases sold through Link</h2>
      <p>
        If the payment page said that your purchase is sold through Link, a service of Stripe, you can also ask{" "}
        <a href="https://support.link.com/topics/sold-through-link">Link support</a> for a refund within 60 days of the
        payment, under Link&rsquo;s own refund rules. If those rules give you more than this page, they win. We still
        suggest writing to us first: we can fix a code, and Link can only return the money.
      </p>

      <h2 data-testid="legal-heading" id="what-happens-to-a-refunded-code">What happens to a refunded code</h2>
      <p>
        After a full refund, by us or by Link, the code stops redirecting, because it is no longer paid for. Please
        replace it in print before you ask for the money back. This is one of the three exceptions to
        our promise listed in the <Link href={to("/terms")}>terms</Link>.
      </p>

      <h2 data-testid="legal-heading" id="packs-of-codes">Packs of codes</h2>
      <p>
        The same rule applies to each code created from a pack. Within 14 days of buying, a consumer can get the
        unused credits refunded at the pack&rsquo;s price per code, as section 5 of the{" "}
        <Link href={to("/terms#withdrawal")}>terms</Link> explains. The button &ldquo;Cancel contract here&rdquo; is on
        the receipt of the pack.
      </p>

      <h2 data-testid="legal-heading" id="business-and-agency-plans">Business and Agency plans</h2>
      <ul>
        <li>
          You can cancel at any time on the page of your plan. The plan runs to the end of the period you paid for; we do
          not refund the rest of that period.
        </li>
        <li>
          If you are a consumer, you can cancel a new subscription within 14 days and get your money back, minus what
          you used: the days or the included codes you made, whichever is the larger share. Section 5 of the{" "}
          <Link href={to("/terms#withdrawal")}>terms</Link> has an example.
        </li>
        <li>
          If a plan tool does not work because of a fault on our side and we cannot fix it within 5 working days of
          your report, we refund the current period minus any included codes you made from it, so those codes keep
          working.
        </li>
        <li>
          A partial refund, including one after you cancel within 14 days, never stops a code. Only a full refund of a payment stops the
          codes made from that payment&rsquo;s included credits, as with packs.
        </li>
      </ul>

      <h2 data-testid="legal-heading" id="how-to-cancel-within-14-days">How to cancel within 14 days</h2>
      <p>
        Press &ldquo;Cancel contract here&rdquo; on the page of your plan or on the receipt of your pack, or{" "}
        <Link href={to("/cancel")}>cancel without signing in</Link>. We confirm by email at once and send the money
        back within 14 days.
      </p>

      <h2 data-testid="legal-heading" id="chargebacks">Chargebacks</h2>
      <p>
        Please write to us before disputing a payment with your bank. While a dispute is open the code is paused. If
        the dispute is closed in our favour, the code works again.
      </p>

      <h2 data-testid="legal-heading" id="your-legal-rights">Your legal rights</h2>
      <p>
        When you buy, you ask us to deliver the code right away and confirm that the statutory 14-day right of
        withdrawal for digital content ends at delivery. This policy does not limit your other rights as a consumer,
        including your rights if the code is faulty.
      </p>
    </LegalPage>
  );
}
