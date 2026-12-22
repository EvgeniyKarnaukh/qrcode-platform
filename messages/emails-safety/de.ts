const de = {
  ownerPausedSubject: "Ihr QR-Code {slug} ist für eine Sicherheitsprüfung pausiert",
  ownerPausedBody:
    "Guten Tag,\n\nIhr dauerhafter QR-Code {link} ist pausiert. Grund: {reason}.\n\nSolange er pausiert ist, sehen alle, die ihn scannen, statt Ihrer Seite einen Sicherheitshinweis. Wir prüfen jede Pause innerhalb von 24 Stunden. Wenn der Link sicher ist, antworten Sie auf diese E-Mail und teilen Sie es uns mit. Wurde die Seite gehackt oder verändert, bringen Sie sie in Ordnung und antworten Sie uns. Dann schalten wir den Code wieder ein.\n\nIhr Code, Ihre gedruckten Aufkleber und Ihr Kurzlink bleiben Ihre. Es wird nichts gelöscht.\n\n{brand}",
  ownerRestoredSubject: "Ihr QR-Code {slug} funktioniert wieder",
  ownerRestoredBody: "Guten Tag,\n\ndie Sicherheitsprüfung Ihres QR-Codes {link} ist abgeschlossen. Er öffnet wieder Ihre Seite.\n\n{brand}",
  reasonLinkCheck: "Google hat die geöffnete Seite als unsicher eingestuft ({threats})",
  reasonReport: "Jemand hat den Code gemeldet, und wir prüfen die geöffnete Seite",
  reasonManual: "Unser Team prüft die geöffnete Seite",
  adminReportSubject: "[Missbrauchsmeldung] {slug} · {category} · Antwort bis {due}",
  adminReportBody:
    "Neue Missbrauchsmeldung.\n\nCode: {slug}\nÖffnet: {destination}\nKategorie: {category}\nDetails: {details}\nGemeldet von: {reporter}\nAutomatische Prüfung: {check}\nAktueller Status des Codes: {status}\n\nIm Admin-Bereich entscheiden: {adminUrl}",
  adminPausedSubject: "[Automatisch pausiert] {slug} von Google als unsicher eingestuft",
  adminPausedBody:
    "Der Code {slug} wurde automatisch pausiert.\n\nÖffnet: {destination}\nBedrohungen: {threats}\nInhaber: {owner}\n\nInnerhalb von 24 Stunden prüfen: {adminUrl}",
  adminDigestSubject: "[Sicherheit] {open} offene Meldungen, {overdue} älter als 24 Stunden",
  adminDigestBody:
    "Tägliche Sicherheitsübersicht.\n\nOffene Meldungen: {open}\nÄlter als die versprochenen 24 Stunden: {overdue}\nHeute geprüfte Links: {checked}\nNeu beanstandet und pausiert: {paused}\nFehlgeschlagene Prüfungen (morgen erneut): {errors}\n\n{adminUrl}",
  none: "keine",
};
export default de;
