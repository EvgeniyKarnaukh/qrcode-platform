const copy = {
  "title": "Frequently asked questions",
  "lead": "Straight answers about free and permanent QR codes, pricing, privacy and what happens after you print.",
  "faqLink": "FAQ",
  "helpLink": "Help center",
  "allQuestions": "Read all questions",
  "moreHelp": "Still need help?",
  "guides": "Step-by-step guides",
  "promise": "Our promise",
  "refund": "Refund policy",
  "privacy": "Privacy policy",
  "pricing": "Pricing",
  "support": "Contact support",
  /** Shown with the payment questions while Stripe Managed Payments are on (ADR 0014). */
  "managedItems": [
    {
      "q": "Why does my payment say Link?",
      "a": "Card payments on this site are sold through Link, a Stripe service. Link charges the right tax for your country and emails you the receipt and the invoice. Your card statement shows LINK.COM*. The code itself, support and our lifetime promise stay with us."
    },
    {
      "q": "Can I pay by card from any country?",
      "a": "From almost any. Stripe does not take these payments from China, Cuba, Iran, Kosovo, North Korea, Russia, Syria, Ascension Island or Tristan da Cunha. At checkout you may see the price in your own currency."
    }
  ],
  "groups": {
    "promise": {
      "title": "Codes and our promise",
      "items": [
        {
          "q": "Is the free QR code really free?",
          "a": "Yes. The static generator has no account requirement, watermark or download limit. The content is stored in the code itself, not on our service."
        },
        {
          "q": "What does lifetime mean?",
          "a": "A permanent code has no expiry date or renewal fee. It keeps opening its last destination even if a subscription ends or you archive it. Only abuse, a refund or a payment dispute can stop it."
        },
        {
          "q": "Why can I trust the lifetime promise?",
          "a": "Link codes use ltqr.net on Cloudflare, separate from the website and database. We publish the promise in our terms and test the redirect rules on every change. Hosted content pages still need our website to show their content."
        },
        {
          "q": "What happens if Lifetime QR Code closes?",
          "a": "Our published handover plan calls for at least 12 months’ notice, continued redirects during that time and transfer of ltqr.net and the redirects to a party committed to keeping them working. If no one takes over, the plan is fixed prepaid redirects and static hosted pages for as long as the domain is paid. Prepaying the domain for ten years is still to be done."
        },
        {
          "q": "What is the difference between static and permanent codes?",
          "a": "A static code stores its content directly and cannot be changed after printing. A permanent code contains our short link; you can change what it opens without replacing the printed picture."
        },
        {
          "q": "Can I convert a printed static code into an editable one?",
          "a": "No. A static code already contains its destination or content. Create a permanent code and print the new picture instead."
        }
      ]
    },
    "payments": {
      "title": "Payments and plans",
      "items": [
        {
          "q": "How much does a permanent code cost?",
          "a": "One code costs €29 once, including VAT. There is no monthly fee for the code. Packs of 10 and 50 cost €199 and €690 respectively, including VAT."
        },
        {
          "q": "How do packs work?",
          "a": "A pack adds credits to your account. One credit creates one permanent code. Use your credits individually or in bulk; they never expire."
        },
        {
          "q": "Do I need a subscription?",
          "a": "No. You can buy permanent codes or packs without a plan. Business and Agency are optional subscriptions with additional tools and included permanent-code credits; see Pricing for current features and limits."
        },
        {
          "q": "What if I cancel a Business or Agency plan?",
          "a": "Your plan ends after the paid period. Only plan tools stop; the codes you made keep working and remain editable. Unused credits stay yours."
        },
        {
          "q": "Can I get a refund?",
          "a": "If a fault on our side stops your code and we cannot fix it within five working days of your report, we refund the full amount. A delivered code is not refunded for a change of mind; consumers may withdraw for unused pack credits within 14 days. Separate rules apply to subscriptions. See the refund policy for details and your legal rights."
        },
        {
          "q": "Can I get a VAT invoice?",
          "a": "Yes. Enter your company name and VAT number at checkout if applicable. After payment, open the account menu in My codes and select Receipts to print your receipt or save it as a PDF."
        }
      ]
    },
    "usage": {
      "title": "Using your codes",
      "items": [
        {
          "q": "How do I change a destination after printing?",
          "a": "Sign in with the email used at purchase. In My codes, open the code, then choose Edit, enter a secure HTTPS address and save. Allow about a minute for the update to reach the edge network; the printed code stays the same."
        },
        {
          "q": "Can I count scans?",
          "a": "Permanent codes have scan counts by day, country and device, with no unique-visitor counts. View them in My codes. You can turn counting off per code without stopping the code."
        },
        {
          "q": "What data do you store about people who scan?",
          "a": "We store daily aggregated scan counts by country and device or operating system, not individual IP addresses or tracking cookies. Bots and link previews are excluded. See the privacy policy."
        },
        {
          "q": "Can I export my codes and links?",
          "a": "Yes. In My codes, open the account menu and select Download everything for CSV and JSON exports; JSON also includes orders. The dashboard also offers a ZIP of code images and a spreadsheet of links."
        },
        {
          "q": "What happens if I archive a code?",
          "a": "Archiving only hides it from the active list. It keeps working. You can find archived codes in My codes and move them back to active."
        },
        {
          "q": "How do I report a harmful QR code?",
          "a": "Use Report a QR code in the footer and enter the short link. A person checks each report within 24 hours; a code confirmed dangerous is paused."
        }
      ]
    }
  }
};
export default copy;
