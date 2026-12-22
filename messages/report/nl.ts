const nl = {
  metaTitle: "Een QR-code melden | Lifetime QR Code",
  metaDescription:
    "Heb je een QR-code gescand die naar een valse of gevaarlijke pagina leidde? Laat het ons weten. We controleren elke melding binnen 24 uur.",
  title: "Een QR-code melden",
  lead: "Opende een code van ons een valse inlogpagina, oplichting of een onverwachte download? Laat het ons weten. Een mens controleert elke melding binnen 24 uur, en als de pagina gevaarlijk is, pauzeren we de code meteen.",
  safetyTip: "Heb je op die pagina een wachtwoord of kaartnummer ingevuld, wijzig dan nu het wachtwoord en bel je bank.",
  form: {
    codeLabel: "Link die onder de code staat",
    codePlaceholder: "ltqr.net/AB3DEF7",
    codeHelp: "Hij staat onder de QR-code gedrukt. Je ziet hem ook als je de code met je camera scant.",
    categoryLabel: "Wat is er mis",
    categories: {
      phishing: "Valse inlog- of betaalpagina (phishing)",
      malware: "Er wordt iets schadelijks gedownload",
      scam: "Oplichting of fraude",
      illegal: "Illegale inhoud",
      other: "Iets anders",
    },
    detailsLabel: "Wat is er gebeurd (optioneel)",
    detailsPlaceholder: "Waar je de code vond en wat de pagina vroeg.",
    emailLabel: "Je e-mailadres (optioneel)",
    emailHelp: "Alleen als je wilt horen wat we hebben besloten. We gebruiken het nergens anders voor.",
    submit: "Melding versturen",
    sending: "Versturen…",
    doneTitle: "Bedankt. We hebben je melding ontvangen.",
    doneText: "Een mens controleert hem binnen 24 uur.",
    donePaused: "Google bevestigt dat de pagina gevaarlijk is, dus we hebben deze code al gepauzeerd.",
    another: "Nog een code melden",
    errors: {
      "code-missing": "Vul de link in die onder de code staat.",
      "code-invalid": "Dit lijkt niet op een van onze links. Die zien er zo uit: ltqr.net/AB3DEF7.",
      category: "Kies wat er mis is.",
      "details-too-long": "Houd het onder de 2.000 tekens.",
      "email-invalid": "Controleer het e-mailadres of laat het leeg.",
      "unknown-code":
        "We konden deze code niet vinden. Controleer de letters onder de code. Codes van andere diensten meld je bij die dienst.",
      "rate-limited": "Te veel meldingen vanaf jouw netwerk in het afgelopen uur. Probeer het later opnieuw.",
      server: "Er ging iets mis aan onze kant. Probeer het over een minuut opnieuw.",
    },
  },
  footerLink: "Een QR-code melden",
};
export default nl;
