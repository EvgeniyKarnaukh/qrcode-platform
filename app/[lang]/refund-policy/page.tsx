import type { Metadata } from "next";
import { localizedAlternates } from "@/modules/i18n";
import { getLocale } from "@/modules/i18n/server";
import Link from "next/link";
import { formatLegalDate, LegalPage } from "@/app/_components/legal-page";
import { site } from "@/app/_lib/site";

export async function generateMetadata(): Promise<Metadata> {
  return {
  title: `Refund policy | ${site.brandName}`,
  description: "If your code does not work because of us and we cannot fix it, you get your money back.",
  alternates: localizedAlternates(await getLocale(), "/refund-policy"),
  };
}

export default function RefundPolicyPage() {
  return (
    <LegalPage title="Refund policy" updated={formatLegalDate(site.termsVersion)}>
      <p>
        <strong>
          If your code does not work because of a fault on our side and we cannot fix it, you get your money back.
        </strong>
      </p>

      <h2>When we refund</h2>
      <p>
        Tell us about the problem at <a href={`mailto:${site.supportEmail}`}>{site.supportEmail}</a>, with the email
        you paid with and the short link of the code. If the code does not open because of a fault on our side and we
        cannot fix it within 5 working days of your report, we refund the full amount, at any time after purchase.
      </p>

      <h2>When we do not refund</h2>
      <p>
        Your code is delivered the moment you pay, so we do not refund for a change of mind. Most problems do not need
        a refund anyway:
      </p>
      <ul>
        <li>a wrong or broken destination link: change it in your dashboard, the printed code stays the same;</li>
        <li>a website you link to is down: the code still works and will open it again once it is back;</li>
        <li>a code blocked for abuse under section 9 of the <Link href="/terms">terms</Link>.</li>
      </ul>

      <h2>What happens to a refunded code</h2>
      <p>
        A refunded code stops redirecting, because it is no longer paid for. This is one of the three exceptions to
        our promise listed in the <Link href="/terms">terms</Link>.
      </p>

      <h2>Packs of codes</h2>
      <p>
        The same rule applies to each code created from a pack. Within 14 days of buying, a consumer can get the
        unused credits refunded at the pack&rsquo;s price per code, as section 5 of the{" "}
        <Link href="/terms#withdrawal">terms</Link> explains.
      </p>

      <h2>Business and Agency plans</h2>
      <ul>
        <li>
          You can cancel at any time in your dashboard. The plan runs to the end of the period you paid for; we do
          not refund the rest of that period.
        </li>
        <li>
          If you are a consumer, you can withdraw from a new subscription within 14 days and get the first payment
          back, minus the days used, as section 5 of the{" "}
          <Link href="/terms#withdrawal">terms</Link> explains.
        </li>
        <li>
          If a plan tool does not work because of a fault on our side and we cannot fix it within 5 working days of
          your report, we refund the current period minus any included codes you made from it, so those codes keep
          working.
        </li>
        <li>
          A partial refund, including a withdrawal, never stops a code. Only a full refund of a payment stops the
          codes made from that payment&rsquo;s included credits, as with packs.
        </li>
      </ul>

      <h2>Chargebacks</h2>
      <p>
        Please write to us before disputing a payment with your bank. While a dispute is open the code is paused. If
        the dispute is closed in our favour, the code works again.
      </p>

      <h2>Your legal rights</h2>
      <p>
        When you buy, you ask us to deliver the code right away and confirm that the statutory 14-day right of
        withdrawal for digital content ends at delivery. This policy does not limit your other rights as a consumer,
        including your rights if the code is faulty.
      </p>
    </LegalPage>
  );
}
