const nl = {
  ownerPausedSubject: "Je QR-code {slug} is gepauzeerd voor een veiligheidscontrole",
  ownerPausedBody:
    "Hallo,\n\nJe permanente QR-code {link} is gepauzeerd. Reden: {reason}.\n\nZolang hij gepauzeerd is, zien mensen die hem scannen een veiligheidsmelding in plaats van je pagina. We beoordelen elke pauze binnen 24 uur. Is de link veilig, beantwoord dan deze e-mail en laat het ons weten; is hij gehackt of gewijzigd, herstel dan de pagina en antwoord, dan zetten we de code weer aan.\n\nJe code, je gedrukte stickers en je korte link blijven van jou. Er wordt niets verwijderd.\n\n{brand}",
  ownerRestoredSubject: "Je QR-code {slug} werkt weer",
  ownerRestoredBody: "Hallo,\n\nDe veiligheidscontrole van je QR-code {link} is afgerond. Hij opent je pagina weer.\n\n{brand}",
  reasonLinkCheck: "Google heeft de pagina die hij opent als onveilig gemarkeerd ({threats})",
  reasonReport: "iemand heeft hem gemeld en we controleren de pagina die hij opent",
  reasonManual: "ons team controleert de pagina die hij opent",
  adminReportSubject: "[Melding van misbruik] {slug} · {category} · antwoord vóór {due}",
  adminReportBody:
    "Nieuwe melding van misbruik.\n\nCode: {slug}\nOpent: {destination}\nCategorie: {category}\nDetails: {details}\nMelder: {reporter}\nAutomatische controle: {check}\nStatus van de code nu: {status}\n\nBeslis in het beheerpaneel: {adminUrl}",
  adminPausedSubject: "[Automatische pauze] {slug} door Google als onveilig gemarkeerd",
  adminPausedBody:
    "Code {slug} is automatisch gepauzeerd.\n\nOpent: {destination}\nDreigingen: {threats}\nEigenaar: {owner}\n\nBeoordeel binnen 24 uur: {adminUrl}",
  adminDigestSubject: "[Veiligheid] Open meldingen: {open}, langer dan 24 uur: {overdue}",
  adminDigestBody:
    "Dagelijks veiligheidsoverzicht.\n\nOpen meldingen: {open}\nLanger dan de beloofde 24 uur: {overdue}\nLinks gecontroleerd vandaag: {checked}\nNieuw gemarkeerd en gepauzeerd: {paused}\nMislukte controles (morgen opnieuw): {errors}\n\n{adminUrl}",
  none: "geen",
};
export default nl;
