const fr = {
  packDone: {
    "title": {
      "one": "{count} code est à vous",
      "other": "{count} codes sont à vous"
    },
    "text": "Utilisez-les maintenant ou plus tard. Ils n’expirent jamais.",
    "oneByOne": "Un par un"
  },

  meta: {
    title: "Packs de QR codes : 10 pour {price10}, 50 pour {price50} | {brand}",
    description:
      "Achetez des QR codes dynamiques permanents en packs et créez-les un par un, depuis une liste ou un CSV. Un paiement, sans abonnement ni renouvellement.",
    doneTitle: "Votre pack de codes | {brand}",
    bulkTitle: "Créer des codes en série | {brand}",
  },
  nav: { oneCode: "Un seul code", myCodes: "Mes codes", buyPack: "Acheter un pack" },

  packs: {
    title: "Plus de codes, moins cher par code",
    lead: "Un pack ajoute des crédits à votre compte. Chaque crédit permet de créer un QR code permanent, quand vous en avez besoin : un par un, à partir d’une liste collée ou d’un fichier CSV. Les crédits n’expirent pas.",
    canceled: "Le paiement a été annulé, rien n’a été débité.",
    balance: { one: "Il vous reste {count} crédit.", other: "Il vous reste {count} crédits." },
    makeNow: "Créer des codes maintenant",
    save: "Économisez {percent} %",
    once: "une seule fois, TVA incluse",
    perCode: "{perCode} par code au lieu de {single}.",
    pack_10: { title: "10 codes permanents", fit: "Tables, chambres, petite boutique ou quelques annonces." },
    pack_50: { title: "50 codes permanents", fit: "Établissements, agences immobilières, produits, événements." },
    buy: "Acheter {count} codes",
    opening: "Ouverture du paiement sécurisé…",
    consent: "Je veux créer des codes tout de suite. J’accepte que mon droit de rétractation de 14 jours prenne fin pour chaque code dès que je le crée.",
    accept: "En payant, vous acceptez les {terms} et la {refund}.",
    terms: "Conditions",
    refund: "politique de remboursement",
    errors: {
      "bad-sku": "Choisissez un pack.",
      consent: "Cochez la case pour confirmer. Nous avons besoin de votre accord pour livrer les codes immédiatement.",
      "checkout-failed": "Impossible d’ouvrir la page de paiement. Veuillez réessayer dans une minute.",
    },
    promise: "Un code payé continue de fonctionner même si vous cessez de nous payer. Seuls un abus, un remboursement intégral ou une contestation du paiement peuvent l'arrêter, comme l'expliquent nos conditions.",
    points: [
      "Changez le lien de chaque code après l’impression, aussi souvent que vous le souhaitez",
      "Créez de nombreux codes à la fois et téléchargez-les dans un seul ZIP de fichiers SVG prêts à imprimer",
      "Ni abonnement, ni renouvellement, ni date d’expiration, pour les codes comme pour les crédits",
    ],
  },

  done: {
    confirming: "Confirmation de votre paiement…",
    processingTitle: "Paiement en cours de traitement",
    processingBody: "Votre banque confirme encore le paiement. Les crédits apparaîtront sur votre compte dès qu’il sera validé.",
    checkAgain: "Vérifier de nouveau",
    notFoundTitle: "Nous n’avons pas trouvé ce paiement",
    notFoundBody: "Si vous avez payé, vos crédits sont en sécurité. Connectez-vous avec l’adresse e-mail utilisée pour payer afin de les voir.",
    signIn: "Se connecter",
    balance: { one: "Vous avez maintenant {count} crédit.", other: "Vous avez maintenant {count} crédits." },
    makeCodes: "Créer mes codes",
    otherEmail: "Les crédits sont associés à {email}. Connectez-vous avec cette adresse pour les utiliser. Nous envoyons un lien à usage unique, sans mot de passe.",
    signInAndMake: "Se connecter et créer mes codes",
  },

  bulk: {
    title: "Créer des codes en série",
    loading: "Chargement de vos crédits…",
    noCredits: "Vous n’avez plus de crédits. {link} pour créer des codes en série.",
    buyLink: "Achetez 10 ou 50 codes",
    form: {
      listLabel: "Liens, un par ligne",
      placeholder: "https://yourcafe.com/menu\nTable 2, https://yourcafe.com/table-2",
      making: "Création de vos codes…",
      rowProblem: "Ligne {line} : « {value} ». {problem}",
      rowProblemEmpty: "Ligne {line} : {problem}",
      errors: {
        "signed-out": "Votre session a expiré. Connectez-vous de nouveau.",
        "file-too-big": "Ce fichier est trop volumineux. Importez 1 000 lignes au maximum.",
        failed: "Impossible de créer les codes. Aucun crédit n’a été utilisé. Veuillez réessayer.",
        empty: "Ajoutez au moins un lien, un par ligne, ou importez un fichier CSV.",
        "too-many-rows": "Cela fait plus de 1 000 codes. Divisez la liste et créez-les en plusieurs fois.",
        "no-link-column": "Nous n’avons pas trouvé la colonne des liens. Nommez-la url ou link, ou indiquez un lien par ligne.",
        "not-enough-credits": "Cette liste demande {needed} crédits et vous en avez {balance}. Achetez un pack ou raccourcissez la liste.",
        "invalid-rows": {
          one: "{count} ligne est à corriger. Aucun code n’a encore été créé.",
          other: "{count} lignes sont à corriger. Aucun code n’a encore été créé.",
        },
      },
      destination: {
        empty: "Saisissez le lien que ce code doit ouvrir.",
        "too-long": "Ce lien est trop long. Utilisez une adresse plus courte.",
        "control-characters": "Le lien contient des caractères invisibles. Collez-le de nouveau ou saisissez-le.",
        "not-http": "Utilisez une adresse web qui commence par https://",
        "not-https": "Utilisez une adresse sécurisée qui commence par https://. Les codes permanents n’ouvrent que des sites chiffrés, pour protéger les personnes qui les scannent.",
        credentials: "Retirez le nom et le @ placés avant l’adresse. Ce type de lien sert à imiter des sites de confiance.",
        "incomplete-host": "Indiquez l’adresse complète, par exemple https://yourcafe.com",
        invalid: "Cela ne ressemble pas à une adresse web. Essayez https://yourcafe.com",
        unsafe: "Google signale cette page comme dangereuse (hameçonnage ou logiciel malveillant). Un code ne peut donc pas l’ouvrir.",
      },
    },
  },

  credits: {
    dashboardNote: { one: "Vous avez {count} crédit issu de votre pack.", other: "Vous avez {count} crédits issus de votre pack." },
    makeCodes: "Créer des codes",
    makeMany: "Créer en série",
    downloadAll: "Tout télécharger en ZIP",
    packsLink: "Packs de 10 et 50",
    createMore: "Besoin de plus ? {link}",
    createMoreLink: "10 codes pour {price10}, 50 pour {price50}",
    useCredit: { one: "Utiliser 1 crédit (il en reste {count})", other: "Utiliser 1 crédit (il en reste {count})" },
    making: "Création de votre code…",
    errors: {
      "signed-out": "Votre session a expiré. Connectez-vous de nouveau pour utiliser vos crédits.",
      "no-credits": "Vous n’avez plus de crédits. Payez ce code ou achetez un pack.",
      unsafe:
        "Google signale cette page comme dangereuse (hameçonnage ou logiciel malveillant). Un code ne peut donc pas l’ouvrir. Si c’est votre site, vérifiez-le dans Google Search Console, puis réessayez.",
      failed: "Impossible de créer le code. Aucun crédit n’a été utilisé. Veuillez réessayer.",
    },
    packPaidTitle: "Votre pack est payé",
    packPaidBody: "{count} crédits ont été ajoutés au compte {email}.",
  },
};
export default fr;
