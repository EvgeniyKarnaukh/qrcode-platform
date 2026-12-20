const de = {
  "ownerPausedSubject": "Ihr QR Code {slug} wird für eine Sicherheitsprüfung pausiert",
  "ownerPausedBody": "Hallo,\n\nIhr permanenter QR-Code {link} wird aufgrund {reason} angehalten.\n\nWährend es pausiert ist, sehen Leute, die es scannen, eine Sicherheitsmitteilung anstelle Ihrer Seite. Wir überprüfen jede Pause innerhalb von 24 Stunden. Wenn der Link sicher ist, antworten Sie auf diese E-Mail und sagen Sie uns; Wenn es gehackt oder geändert wurde, reparieren Sie die Seite und antworten Sie, und wir schalten den Code wieder ein.\n\nIhr Code, Ihre bedruckten Aufkleber und Ihr kurzer Link bleiben bei Ihnen. Nichts wird gelöscht.\n\n{brand}",
  "ownerRestoredSubject": "Ihr QR Code {slug} funktioniert wieder",
  "ownerRestoredBody": "Hallo,\n\nDie Sicherheitsprüfung Ihres QR-Codes {link} ist abgeschlossen. Es öffnet Ihre Seite wieder.\n\n{brand}",
  "reasonLinkCheck": "Google markiert die Seite, die sie öffnet, als unsicher ({threats})",
  "reasonReport": "Jemand hat es gemeldet und wir überprüfen die Seite, die es öffnet",
  "reasonManual": "Unser Team überprüft die Seite, die es öffnet",
  "adminReportSubject": "[Missbrauchsbericht] {slug} · {category} · Antwort von {due}",
  "adminReportBody": "Neuer Missbrauchsbericht.\n\nCode: {slug}\nÖffnet: {destination}\nKategorie: {category}\nDetails: {details}\nReporter: {reporter}\nAutomatische Überprüfung: {check}\nCode-Status jetzt: {status}\n\nEntscheiden Sie im Admin-Panel: {adminUrl}",
  "adminPausedSubject": "[Auto-Pause] {slug} gekennzeichnet von Google",
  "adminPausedBody": "Code {slug} wurde automatisch angehalten.\n\nÖffnet: {destination}\nBedrohungen: {threats}\nEigentümer: {owner}\n\nBewertung innerhalb von 24 Stunden: {adminUrl}",
  "adminDigestSubject": "[Sicherheit] {open} offene Berichte, {overdue} nach 24 Stunden",
  "adminDigestBody": "Tägliche Sicherheitsübersicht.\n\nOffene Berichte: {open}\nVergangen am 24-Stunden-Versprechen: {overdue}\nLinks, die heute überprüft werden: {checked}\nNeu markiert und pausiert: {paused}\nÜberprüfungen, die fehlgeschlagen sind (morgen retry): {errors}\n\n{adminUrl}",
  "none": "none"
};
export default de;
