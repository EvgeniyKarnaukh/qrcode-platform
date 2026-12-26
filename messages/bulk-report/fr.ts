const fr = {
  bulk: {
    "balanceShort": {
      "one": "Vous avez {count} crédit. Un code en utilise un.",
      "other": "Vous avez {count} crédits. Un code en utilise un."
    },
    "addTitle": "Ajoutez votre liste",
    "addText": "Un fichier CSV d’Excel ou de Google Sheets, 1 000 liens maximum.",
    "dropHere": "Déposez le fichier ici",
    "chooseFile": "Choisir un fichier",
    "pasteLinks": "Ou coller des liens",
    "pasteTitle": "Coller des liens",
    "pasteText": "Un par ligne. Le nom avant le lien est facultatif.",
    "next": "Suivant",
    "checking": "Vérification de votre liste…",
    "checkTitle": {
      "one": "{count} code à créer",
      "other": "{count} codes à créer"
    },
    "checkText": "Parcourez la liste. Nous n’avons trouvé aucune erreur dans les liens.",
    "more": "et {count} de plus",
    "make": {
      "one": "Créer {count} code",
      "other": "Créer {count} codes"
    },
    "takes": {
      "one": "Utilise {count} de vos {balance} crédits. Vous pourrez changer chaque lien plus tard.",
      "other": "Utilise {count} de vos {balance} crédits. Vous pourrez changer chaque lien plus tard."
    },
    "fixTitle": "La liste est à corriger",
    "otherList": "Choisir une autre liste",
    "ready": {
      "one": "{count} code est prêt",
      "other": "{count} codes sont prêts"
    },
    "readyText": "Un fichier ZIP avec toutes les images pour l’impression, un tableur et un rapport PDF pour votre client.",
    "downloadAll": "Tout télécharger",
    "addNames": "Ajouter des noms au rapport",
    "onlyReport": "Seulement le rapport",
    "lost": "La connexion a été interrompue et les codes sont peut-être déjà prêts. Rechargez la page et regardez sous « Listes précédentes » avant de réessayer.",
    "optional": "(facultatif)",
    "done": "Terminé"
  },
  download: {
    reportTitle: "Noms sur le rapport",
    reportHelp: "Facultatif. Ils apparaissent sur la première page du PDF et ne sont pas enregistrés.",
    project: "Projet",
    customer: "Client",
    earlier: "Listes précédentes",
  },
  report: {
    title: "Rapport sur les QR codes",
    project: "Projet",
    customer: "Client",
    codes: "Codes dans ce rapport",
    working: "Codes en service le {date}",
    made: "Codes créés le",
    shortLinks: "Adresse des liens courts",
    damage: "Résistance aux dommages",
    damageValue: "Correction d’erreurs de niveau Q : un code reste lisible même si environ 25 % de ses données sont abîmées",
    files: "Fichiers",
    filesValue: "SVG pour imprimer à toutes les tailles, PNG d’au moins 100 mm à 300 dpi, liste CSV de tous les codes",
    service: "Service de QR codes",
    serviceValue: "{brand}, {company}, Irlande. Numéro d’immatriculation {cro}, numéro de TVA {vat}",
    promiseTitle: "Comment fonctionnent ces codes",
    promise: [
      "Chaque code ouvre un lien court qui mène à l’adresse indiquée dans la liste. Cette adresse peut être changée plus tard sans réimprimer le code.",
      "Les codes n’ont ni date d’expiration ni frais annuels. Ils continuent de fonctionner même si le compte qui les a créés cesse de payer un abonnement.",
      "Un code ne s’arrête que s’il sert à une fraude ou à un abus, si son paiement est remboursé ou si son paiement est contesté.",
    ],
    listTitle: "Tous les codes",
    stopped: "Arrêté",
    missingCharacters: "Certains caractères ne peuvent pas être affichés dans ce rapport et sont remplacés par « ? ». La liste CSV contient les noms complets.",
    page: "Page {page} sur {total}",
  },
};
export default fr;
