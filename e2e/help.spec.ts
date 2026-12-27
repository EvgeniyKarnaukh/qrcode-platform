import { expect, test } from "@playwright/test";

const locales = [
  { prefix: "", lang: "en", faq: "Frequently asked questions", help: "How can we help?", article: "Create a free QR code" },
  { prefix: "/de", lang: "de", faq: "Häufig gestellte Fragen", help: "Wie können wir helfen?", article: "Kostenlosen QR-Code erstellen" },
  { prefix: "/fr", lang: "fr", faq: "Questions fréquentes", help: "Comment pouvons-nous vous aider ?", article: "Créer un QR code gratuit" },
  { prefix: "/es", lang: "es", faq: "Preguntas frecuentes", help: "¿Cómo podemos ayudarle?", article: "Crear un código QR gratis" },
  { prefix: "/it", lang: "it", faq: "Domande frequenti", help: "Come possiamo aiutarti?", article: "Creare un codice QR gratuito" },
  { prefix: "/pt", lang: "pt", faq: "Perguntas frequentes", help: "Como podemos ajudar?", article: "Criar um código QR gratuito" },
  { prefix: "/nl", lang: "nl", faq: "Veelgestelde vragen", help: "Hoe kunnen we helpen?", article: "Een gratis QR-code maken" },
  { prefix: "/pl", lang: "pl", faq: "Najczęstsze pytania", help: "Jak możemy pomóc?", article: "Jak utworzyć darmowy kod QR" },
  { prefix: "/uk", lang: "uk", faq: "Поширені питання", help: "Чим допомогти?", article: "Як створити безкоштовний QR-код" },
  { prefix: "/tr", lang: "tr", faq: "Sık sorulan sorular", help: "Nasıl yardımcı olabiliriz?", article: "Ücretsiz QR kod oluşturma" },
];

for (const { prefix, lang, faq, help, article } of locales) {
  test(`FAQ and help work in ${lang} at 360px, including keyboard disclosure and article navigation`, async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 800 });
    await page.goto(`${prefix}/faq`);
    await page.getByTestId("cookie-reject").click();
    await expect(page.getByTestId("faq-title")).toHaveText(faq);
    const questions = page.getByTestId("faq-question");
    await expect(questions).toHaveCount(18);
    // Native details/summary is operable with a keyboard without custom JavaScript.
    await page.getByTestId("faq-summary").first().focus();
    await page.keyboard.press("Enter");
    await expect(questions.first()).toHaveAttribute("open", "");
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(360);

    await page.getByTestId("footer-help").click();
    await expect(page.getByTestId("help-title")).toHaveText(help);
    const links = page.getByTestId("help-article-link");
    await expect(links).toHaveCount(20);
    await page.getByTestId("help-group-summary").first().click();
    await links.first().click();
    await expect(page).toHaveURL(new RegExp(`${prefix}/help/create-free$`));
    await expect(page.getByTestId("help-article-title")).toHaveText(article);
    await expect(page.getByTestId("help-steps")).toBeVisible();
    await expect(page.getByTestId("help-tool-link")).toHaveAttribute("href", prefix || "/");
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(360);
    expect(await page.evaluate(() => document.querySelector<HTMLLinkElement>('link[rel="canonical"]')?.href))
      .toBe(`https://lifetimeqrcode.com${prefix}/help/create-free`);
    await page.getByTestId("help-back").click();
    await expect(page.getByTestId("help-article-link")).toHaveCount(20);
  });
}

test("home FAQ links to the full FAQ and missing help articles are not indexed", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByTestId("home-all-questions")).toHaveAttribute("href", "/faq");
  const response = await page.goto("/help/not-a-guide");
  // Cache Components may stream the not-found UI with HTTP 200; it must never be indexed.
  expect([200, 404]).toContain(response?.status());
  await expect(page.getByTestId("help-article-title")).toHaveCount(0);
  expect(await page.evaluate(() => Array.from(document.querySelectorAll<HTMLMetaElement>('meta[name="robots"]')).some((meta) => meta.content.includes("noindex")))).toBe(true);
});
