const fr = {
  website: {
    label: "Votre site web",
    hint: "Le domaine seulement. Le lien s’ouvrira sur ce site.",
    placeholder: "yourbrand.com",
  },
  gtin: {
    label: "Numéro de produit (GTIN)",
    hint: "Les 8, 12, 13 ou 14 chiffres sous le code-barres",
    placeholder: "9520123456788",
  },
  more: "Lot, numéro de série, date d’expiration (facultatif)",
  moreHint: "Chaque lot ou chaque article aura alors besoin de son propre code. Laissez ces champs vides pour utiliser un seul code pour tout le produit.",
  batch: { label: "Numéro de lot", placeholder: "ABC123" },
  serial: { label: "Numéro de série", placeholder: "00042" },
  expiry: { label: "Date d’expiration" },
  issues: {
    "gtin-length": "Un numéro de produit compte 8, 12, 13 ou 14 chiffres. Recopiez celui qui figure sous le code-barres.",
    "gtin-check-digit": "Le dernier chiffre ne correspond pas aux autres. Vérifiez qu’il n’y a pas d’erreur de saisie.",
    "gtin-restricted": "Ce numéro est réservé à un usage interne dans un magasin ou une entreprise, ou à des bons de réduction. Utilisez le numéro que GS1 vous a attribué pour ce produit.",
    "website-not-domain": "Indiquez seulement le domaine, sans page à la suite, par exemple yourbrand.com",
    "batch-invalid": "20 caractères au maximum : lettres sans accent, chiffres et signes courants. Pas d’espaces.",
    "serial-invalid": "20 caractères au maximum : lettres sans accent, chiffres et signes courants. Pas d’espaces.",
    "expiry-invalid": "Choisissez une date valide.",
  },
  resultLabel: "Lien contenu dans le code",
  openLink: "Ouvrir ce lien pour le tester",
  serverNote: {
    title: "Avant d’imprimer : ce lien doit s’ouvrir sur votre site",
    text: "Votre site doit afficher une page à cette adresse, ou rediriger vers la page du produit. Demandez à la personne qui gère votre site de le configurer, puis testez le lien.",
  },
};

export default fr;
