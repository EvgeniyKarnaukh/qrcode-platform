const it = {
  ownerPausedSubject: "Il tuo codice QR {slug} è in pausa per una verifica di sicurezza",
  ownerPausedBody:
    "Ciao,\n\nil tuo codice QR permanente {link} è in pausa per questo motivo: {reason}.\n\nMentre è in pausa, chi lo scansiona vede un avviso di sicurezza al posto della tua pagina. Esaminiamo ogni pausa entro 24 ore. Se il link è sicuro, rispondi a questa email e faccelo sapere; se è stato violato o modificato, sistema la pagina e rispondi: riattiveremo il codice.\n\nIl codice, gli adesivi stampati e il link breve restano tuoi. Non viene eliminato nulla.\n\n{brand}",
  ownerRestoredSubject: "Il tuo codice QR {slug} funziona di nuovo",
  ownerRestoredBody: "Ciao,\n\nla verifica di sicurezza del tuo codice QR {link} è terminata. Il codice apre di nuovo la tua pagina.\n\n{brand}",
  reasonLinkCheck: "Google ha segnalato come non sicura la pagina che apre ({threats})",
  reasonReport: "qualcuno lo ha segnalato e stiamo controllando la pagina che apre",
  reasonManual: "il nostro team sta controllando la pagina che apre",
  adminReportSubject: "[Segnalazione di abuso] {slug} · {category} · rispondere entro {due}",
  adminReportBody:
    "Nuova segnalazione di abuso.\n\nCodice: {slug}\nApre: {destination}\nCategoria: {category}\nDettagli: {details}\nSegnalato da: {reporter}\nControllo automatico: {check}\nStato attuale del codice: {status}\n\nDecidi nel pannello di amministrazione: {adminUrl}",
  adminPausedSubject: "[Pausa automatica] {slug} segnalato come non sicuro da Google",
  adminPausedBody:
    "Il codice {slug} è stato messo in pausa automaticamente.\n\nApre: {destination}\nMinacce: {threats}\nTitolare: {owner}\n\nVerifica entro 24 ore: {adminUrl}",
  adminDigestSubject: "[Sicurezza] Segnalazioni aperte: {open}, oltre le 24 ore: {overdue}",
  adminDigestBody:
    "Riepilogo giornaliero sulla sicurezza.\n\nSegnalazioni aperte: {open}\nOltre la promessa delle 24 ore: {overdue}\nLink controllati oggi: {checked}\nNuovi segnalati e messi in pausa: {paused}\nControlli non riusciti (si riprova domani): {errors}\n\n{adminUrl}",
  none: "nessuno",
};
export default it;
