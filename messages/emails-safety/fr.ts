const fr = {
  "ownerPausedSubject": "Votre code QR {slug} est mis en pause pour un examen de sécurité",
  "ownerPausedBody": "Bonjour,\n\nVotre code permanent QR {link} est mis en pause car {reason}.\n\nPendant qu'il est mis en pause, les personnes qui le scannent voient un avis de sécurité au lieu de votre page. Nous passons en revue chaque pause dans les 24 heures. Si le lien est sûr, répondez à cet e-mail et dites-le-nous; s'il a été piraté ou modifié, corrigez la page et répondez, et nous rallumerons le code.\n\nVotre code, vos autocollants imprimés et votre lien court restent les vôtres. Rien n'est supprimé.\n\n{brand}",
  "ownerRestoredSubject": "Votre code QR {slug} fonctionne à nouveau",
  "ownerRestoredBody": "Bonjour,\n\nL'examen de sécurité de votre code QR {link} est terminé. Il ouvre à nouveau votre page.\n\n{brand}",
  "reasonLinkCheck": "Google a signalé la page qu'il ouvre comme dangereux ({threats})",
  "reasonReport": "quelqu'un l'a signalé et nous vérifions la page qu'il ouvre",
  "reasonManual": "Notre équipe vérifie la page qu’elle ouvre",
  "adminReportSubject": "[Sauvetage] {slug} · {category} · réponse par {due}",
  "adminReportBody": "Un nouveau rapport d'abus.\n\nCode: {slug}\nOuverture: {destination}\nCatégorie: {category}\nDétails: {details}\nJournaliste: {reporter}\nVérification automatique: {check}\nStatut du code maintenant: {status}\n\nDécidez dans le panneau d'administration: {adminUrl}",
  "adminPausedSubject": "[Auto-pause] {slug} signalé en danger par Google",
  "adminPausedBody": "Code {slug} a été mis en pause automatiquement.\n\nOuverture: {destination}\nMenaces: {threats}\nPropriétaire: {owner}\n\nCommentaire dans les 24 heures: {adminUrl}",
  "adminDigestSubject": "[Sécurité] {open} rapports ouverts, {overdue} dernières 24 heures",
  "adminDigestBody": "Résumé de sécurité quotidien.\n\nRapports ouverts: {open}\nPassé la promesse de 24 heures: {overdue}\nLiens vérifiés aujourd'hui: {checked}\nNouvellement signalé et mis en pause: {paused}\nContrôles qui ont échoué (réessayer demain): {errors}\n\n{adminUrl}",
  "none": "none"
};
export default fr;
