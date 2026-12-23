const fr = {
  promiseTitle: "Votre QR code fonctionnera toujours. Même si vous cessez de nous payer.",
  promiseText:
    "D’autres générateurs désactivent les codes à la fin d’un abonnement, alors que le menu ou la boîte est déjà imprimé. Pas nous. Un code payé ne s’arrête que s’il sert à une fraude, ou si le paiement est remboursé ou contesté.",
  rulesTitle: "10 règles que nous nous imposons",
  rulesLead:
    "Il n’existe pas de norme commune pour les fournisseurs de QR codes, alors nous avons écrit la nôtre. Chaque règle indique honnêtement si elle est déjà appliquée.",
  readAll: "Lire toutes les règles",
  seePrices: "Voir les tarifs : payez une fois, dès 29 €",
  status: { live: "Appliquée", partly: "Partiellement appliquée", "with-plans": "Dès le lancement des offres", building: "En cours" },
  page: {
    metaTitle: "Les 10 règles des QR codes honnêtes | Lifetime QR Code",
    metaDescription:
      "Dix règles publiques, chacune avec un état honnête : des codes jamais désactivés, pas d’essai caché, des données exportables, une vraie personne à l’assistance.",
    eyebrow: "Notre code de conduite, version 1.0",
    title: "10 règles des QR codes honnêtes",
    lead: "Il n’existe pas de norme commune pour les fournisseurs de QR codes. Nous avons donc écrit nos propres règles et les avons rendues publiques. Chacune indique honnêtement si elle est déjà appliquée et ce qu’il reste à faire.",
    summary: "{live} règles sur 10 sont entièrement appliquées aujourd’hui.",
    updated: "Dernière mise à jour : {date}.",
    nowLabel: "Déjà appliqué",
    nextLabel: "Reste à faire",
    whyTitle: "Pourquoi nous publions ces règles",
    whyText:
      "Beaucoup de services de QR codes désactivent les codes à la fin d’un abonnement, alors que le menu ou la boîte est déjà imprimé. Une règle que vous pouvez vérifier vaut mieux qu’un slogan. Quand les 10 règles seront appliquées, nous les publierons comme une norme ouverte que toute entreprise pourra signer.",
    checkTitle: "Prenez-nous au mot",
    checkText: "Si vous nous voyez enfreindre une règle, écrivez-nous. Une personne lit chaque message.",
    support: "Contacter l’assistance",
    export: "Exporter mes données",
    navPricing: "Tarifs",
    navGenerator: "Générateur gratuit",
    navMyCodes: "Mes codes",
    continuity: {
      title: "Si nous fermons un jour : notre plan de transmission",
      lead: "Nous comptons faire vivre ce service pendant des décennies. Mais une promesse sur des codes imprimés doit aussi couvrir le pire des cas. Voici ce que nous ferons, dans cet ordre.",
      steps: [
        "Nous prévenons tous les clients par e-mail et sur ce site au moins 12 mois avant l’arrêt. Pendant tout ce temps, chaque code payé continue de rediriger vers son dernier lien.",
        "Vous pouvez télécharger à tout moment chaque code et son lien en CSV ou en JSON, et garder ainsi une liste complète.",
        "Les liens courts utilisent leur propre domaine, ltqr.net, et le réseau de Cloudflare, séparés de ce site et de sa base de données. Les codes de lien continuent de rediriger même quand ce site est en panne ; les codes qui ouvrent une page hébergée (contact, accès Wi-Fi, texte) ont encore besoin de ce site.",
        "Nous confions le domaine des liens courts et la liste des redirections à une entreprise ou une organisation qui s’engage par écrit à maintenir tous les codes payés, et nous la nommons dans notre annonce.",
        "Si personne ne prend la relève, chaque code de lien payé garde une redirection fixe et prépayée vers son dernier lien aussi longtemps que le domaine est payé, et chaque page hébergée devient une page statique servie de la même façon.",
      ],
      status: "Reste à faire : payer le domaine des liens courts 10 ans à l’avance. Nous mettrons cette page à jour quand ce sera fait.",
    },
  },
  rules: {
    neverOff: {
      title: "Un code imprimé n’est jamais désactivé",
      text: "Même si vous cessez de payer. À la fin d’une offre, le code continue d’ouvrir votre dernier lien.",
      now: "Inscrit dans nos règles et testé à chaque modification. Seuls une fraude, un remboursement ou un paiement contesté arrêtent un code payé.",
      next: "",
    },
    noHiddenTrials: {
      title: "Pas d’essai caché",
      text: "Vous voyez le prix avant de créer un code. Rien ne devient payant sans votre accord.",
      now: "Chaque prix s’affiche avant la création du code, et un code permanent se paie une seule fois.",
      next: "",
    },
    renewalReminder: {
      title: "Un rappel avant chaque renouvellement",
      text: "Un e-mail avant chaque prélèvement, pour les entreprises aussi.",
      now: "Business et Agency sont disponibles. Un e-mail de rappel part quelques jours avant chaque renouvellement, mensuel ou annuel.",
      next: "",
    },
    easyCancel: {
      title: "Résiliation en deux clics",
      text: "Pas d’appel téléphonique, pas de série d’offres pour vous retenir.",
      now: "Dans « Mes codes », « Gérer ou résilier » ouvre la page de facturation, où vous résiliez en deux clics. Pas d’appel, pas d’offre pour vous retenir, et vos codes continuent de fonctionner.",
      next: "",
    },
    yourCodes: {
      title: "Vos codes vous appartiennent",
      text: "Utilisez votre propre domaine et exportez chaque code et chaque lien en CSV ou en JSON.",
      now: "Téléchargez chaque code, lien et commande en CSV ou en JSON depuis « Mes codes », à tout moment et gratuitement. Avec Business et Agency, vos codes peuvent aussi porter votre propre domaine. Il continue de fonctionner après la fin de l’offre, tant que vous gardez le domaine et son enregistrement DNS. L’adresse ltqr.net de chaque code fonctionne toujours.",
      next: "",
    },
    outliveUs: {
      title: "Les codes survivent à l’entreprise",
      text: "Des domaines de liens courts payés des années à l’avance et un plan écrit pour transmettre les redirections si nous fermons un jour.",
      now: "Les liens courts utilisent leur propre domaine et leur propre réseau, séparés de ce site, et notre plan de transmission écrit est publié ci-dessous.",
      next: "Payer le domaine des liens courts 10 ans à l’avance.",
    },
    phishing: {
      title: "Protection contre l’hameçonnage",
      text: "Des liens vérifiés avec des listes de sites dangereux et une réponse à chaque signalement sous 24 heures.",
      now: "Chaque lien ouvert par un code est comparé à la liste des sites dangereux de Google lors de sa création, puis chaque jour. Les codes dynamiques n’ouvrent que des liens https, chaque page hébergée comporte un lien de signalement, et une personne examine chaque signalement sous 24 heures.",
      next: "",
    },
    minimalData: {
      title: "Un minimum de données sur les scans",
      text: "Nous enregistrons uniquement l’heure, le pays et l’appareil d’un scan. Pas d’adresse IP, pas de cookies pour les personnes qui scannent.",
      now: "Un scan ne nous transmet que l’heure, le pays et le type de navigateur. Pas d’adresse IP, pas de cookies pour les personnes qui scannent. Vous pouvez désactiver le comptage pour chaque code.",
      next: "",
    },
    correctCodes: {
      title: "Des codes techniquement corrects",
      text: "Conformes à la norme ISO/IEC 18004, avec une forte correction d’erreurs et une vérification du contraste avant le téléchargement.",
      now: "Les codes respectent la norme ISO/IEC 18004 avec une correction d’erreurs de niveau Q et une marge complète. Le générateur avertit quand le contraste est faible et vérifie qu’un code personnalisé reste lisible. Un outil gratuit crée des codes GS1 Digital Link pour les produits.",
      next: "",
    },
    humanSupport: {
      title: "Une assistance humaine",
      text: "Une vraie personne répond sous 2 jours ouvrés.",
      now: "Écrivez à l’assistance et une personne vous répond sous 2 jours ouvrés.",
      next: "",
    },
  },
};

export default fr;
