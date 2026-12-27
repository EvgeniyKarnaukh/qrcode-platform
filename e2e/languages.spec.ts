import { expect, test, type Page } from "@playwright/test";

async function openMenu(page: Page) {
  const toggle = page.getByTestId("public-menu-toggle");
  if ((page.viewportSize()?.width ?? 1280) < 768) await toggle.click();
}

test("language switch keeps the page, query and fragment, with unprefixed English", async ({ page }) => {
  await page.goto("/pricing?source=language-test#language-test");
  const switcher = page.getByTestId("language-switcher");
  await expect(switcher).toHaveCount(1);
  await openMenu(page);
  await switcher.selectOption("fr");
  await expect(page).toHaveURL(/\/fr\/pricing\?source=language-test#language-test$/);
  expect(await page.evaluate(() => document.documentElement.lang)).toBe("fr");
  expect(await page.evaluate(() => document.head.innerHTML)).toContain('hreflang="x-default"');
  await openMenu(page);
  await switcher.selectOption("de");
  await expect(page).toHaveURL(/\/de\/pricing\?source=language-test#language-test$/);
  await openMenu(page);
  await switcher.selectOption("en");
  await expect(page).toHaveURL(/localhost:3000\/pricing\?source=language-test#language-test$/);
  expect(await page.evaluate(() => document.documentElement.lang)).toBe("en");
});

test("language switch preserves the home page and login parameters", async ({ page }) => {
  await page.goto("/");
  const switcher = page.getByTestId("language-switcher");
  await expect(switcher).toHaveCount(1);
  await openMenu(page);
  await switcher.selectOption("es");
  await expect(page).toHaveURL(/\/es$/);
  await openMenu(page);
  await switcher.selectOption("en");
  await expect(page).toHaveURL(/localhost:3000\/$/);

  await page.goto("/login?next=%2Fdashboard&email=test%40example.com");
  await expect(switcher).toHaveCount(1);
  await openMenu(page);
  await switcher.selectOption("de");
  await expect(page).toHaveURL(/\/de\/login\?next=%2Fdashboard&email=test%40example.com$/);
  // Anchored to the host: "/login" alone also matches "/de/login", before the switch.
  await openMenu(page);
  await switcher.selectOption("en");
  await expect(page).toHaveURL(/localhost:3000\/login\?next=%2Fdashboard&email=test%40example.com$/);
});

test("a language picked before the page is interactive still applies, and Back returns", async ({ page }) => {
  // Hold the scripts back, so the choice is made on plain HTML.
  let release = () => {};
  const held = new Promise<void>((resolve) => { release = resolve; });
  await page.route(/\/_next\/static\/.*\.js/, async (route) => {
    await held;
    await route.continue();
  });
  await page.goto("/de/pricing", { waitUntil: "commit" });
  await openMenu(page);
  await page.getByTestId("language-switcher").selectOption("en");
  await expect(page).toHaveURL(/localhost:3000\/de\/pricing$/);
  release();
  await expect(page).toHaveURL(/localhost:3000\/pricing$/);
  await expect(page.locator("html")).toHaveAttribute("lang", "en");

  await page.goBack();
  await expect(page).toHaveURL(/localhost:3000\/de\/pricing$/);
  await page.waitForLoadState("networkidle");
  await expect(page).toHaveURL(/localhost:3000\/de\/pricing$/);
  await expect(page.getByTestId("language-switcher")).toHaveValue("de");
});

test("new paid content and API pages render translated copy", async ({ page }) => {
  const cases = [
    { lang: "de", help: "Beim Scannen öffnet der Code diesen Inhalt.", signIn: "Anmelden", auth: "Authentifizierung" },
    { lang: "fr", help: "Une fois scanné, le code ouvre ce contenu.", signIn: "Se connecter", auth: "Authentification" },
    { lang: "es", help: "Al escanearlo, el código abre este contenido.", signIn: "Iniciar sesión", auth: "Autenticación" },
    { lang: "it", help: "Quando viene scansionato, il codice apre questo contenuto.", signIn: "Accedi", auth: "Autenticazione" },
    { lang: "pt", help: "Quando é lido, o código abre este conteúdo.", signIn: "Iniciar sessão", auth: "Autenticação" },
    { lang: "nl", help: "Bij het scannen opent de code deze inhoud.", signIn: "Inloggen", auth: "Authenticatie" },
    { lang: "pl", help: "Po zeskanowaniu kod otwiera tę treść.", signIn: "Zaloguj się", auth: "Uwierzytelnianie" },
    { lang: "uk", help: "Після сканування код відкриває цей вміст.", signIn: "Увійти", auth: "Автентифікація" },
    { lang: "tr", help: "Kod tarandığında bu içeriği açar.", signIn: "Giriş yap", auth: "Kimlik doğrulama" },
  ];
  for (const { lang, help, signIn, auth } of cases) {
    await page.goto(`/${lang}/create`);
    await page.getByTestId("create-kind-picker").click();
    await page.getByTestId("create-kind-text").click();
    await expect(page.getByTestId("paid-content-help")).toContainText(help);
    await page.goto(`/${lang}/create/done`);
    await expect(page.getByTestId("done-sign-in")).toHaveText(signIn);
    await expect(page.getByTestId("done-sign-in")).toHaveAttribute("href", `/${lang}/login`);
    await page.goto(`/${lang}/developers`);
    await expect(page.getByTestId("api-auth-title")).toHaveText(auth);
    const canonical = await page.evaluate(() => Array.from(document.head.querySelectorAll("link")).find((link) => link.rel === "canonical")?.href);
    expect(new URL(canonical!).pathname).toBe(`/${lang}/developers`);
  }
});
