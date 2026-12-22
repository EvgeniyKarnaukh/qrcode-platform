const fr = {
  ownerPausedSubject: "Votre QR code {slug} est suspendu pour une vérification de sécurité",
  ownerPausedBody:
    "Bonjour,\n\nVotre QR code permanent {link} est suspendu. Motif : {reason}.\n\nPendant la suspension, les personnes qui le scannent voient un avis de sécurité à la place de votre page. Nous examinons chaque suspension sous 24 heures. Si le lien est sûr, répondez à cet e-mail pour nous le dire ; si la page a été piratée ou modifiée, corrigez-la et répondez-nous, et nous réactiverons le code.\n\nVotre code, vos autocollants imprimés et votre lien court restent à vous. Rien n’est supprimé.\n\n{brand}",
  ownerRestoredSubject: "Votre QR code {slug} fonctionne de nouveau",
  ownerRestoredBody: "Bonjour,\n\nLa vérification de sécurité de votre QR code {link} est terminée. Il ouvre de nouveau votre page.\n\n{brand}",
  reasonLinkCheck: "Google a signalé la page ouverte comme dangereuse ({threats})",
  reasonReport: "quelqu’un a signalé le code et nous vérifions la page ouverte",
  reasonManual: "notre équipe vérifie la page ouverte",
  adminReportSubject: "[Signalement d’abus] {slug} · {category} · répondre avant {due}",
  adminReportBody:
    "Nouveau signalement d’abus.\n\nCode : {slug}\nOuvre : {destination}\nCatégorie : {category}\nDétails : {details}\nSignalé par : {reporter}\nVérification automatique : {check}\nÉtat actuel du code : {status}\n\nDécider dans l’administration : {adminUrl}",
  adminPausedSubject: "[Suspension automatique] {slug} signalé comme dangereux par Google",
  adminPausedBody:
    "Le code {slug} a été suspendu automatiquement.\n\nOuvre : {destination}\nMenaces : {threats}\nPropriétaire : {owner}\n\nÀ examiner sous 24 heures : {adminUrl}",
  adminDigestSubject: "[Sécurité] {open} signalements ouverts, {overdue} au-delà de 24 heures",
  adminDigestBody:
    "Bilan de sécurité quotidien.\n\nSignalements ouverts : {open}\nAu-delà des 24 heures promises : {overdue}\nLiens vérifiés aujourd’hui : {checked}\nNouvellement signalés et suspendus : {paused}\nVérifications échouées (nouvel essai demain) : {errors}\n\n{adminUrl}",
  none: "aucun",
};
export default fr;
