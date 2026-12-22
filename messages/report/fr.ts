const fr = {
  metaTitle: "Signaler un QR code | Lifetime QR Code",
  metaDescription:
    "Un QR code scanné vous a mené à une page fausse ou dangereuse ? Dites-le-nous. Nous vérifions chaque signalement sous 24 heures.",
  title: "Signaler un QR code",
  lead: "L’un de nos codes a ouvert une fausse page de connexion, une arnaque ou un téléchargement inattendu ? Dites-le-nous. Une personne vérifie chaque signalement sous 24 heures et, si la page est dangereuse, nous suspendons le code aussitôt.",
  safetyTip: "Si vous avez saisi un mot de passe ou un numéro de carte sur cette page, changez le mot de passe et appelez votre banque dès maintenant.",
  form: {
    codeLabel: "Lien imprimé sous le code",
    codePlaceholder: "ltqr.net/AB3DEF7",
    codeHelp: "Il est imprimé sous le QR code. Votre appareil photo l’affiche aussi quand vous scannez le code.",
    categoryLabel: "Quel est le problème ?",
    categories: {
      phishing: "Fausse page de connexion ou de paiement (hameçonnage)",
      malware: "La page télécharge quelque chose de dangereux",
      scam: "Arnaque ou fraude",
      illegal: "Contenu illégal",
      other: "Autre chose",
    },
    detailsLabel: "Que s’est-il passé ? (facultatif)",
    detailsPlaceholder: "Où vous avez trouvé le code et ce que la page demandait.",
    emailLabel: "Votre e-mail (facultatif)",
    emailHelp: "Seulement si vous voulez connaître notre décision. Nous ne l’utilisons pour rien d’autre.",
    submit: "Envoyer le signalement",
    sending: "Envoi…",
    doneTitle: "Merci. Nous avons bien reçu votre signalement.",
    doneText: "Une personne le vérifiera sous 24 heures.",
    donePaused: "Google confirme que la page est dangereuse. Nous avons donc déjà suspendu ce code.",
    another: "Signaler un autre code",
    errors: {
      "code-missing": "Saisissez le lien imprimé sous le code.",
      "code-invalid": "Cela ne ressemble pas à l’un de nos liens. Nos liens ressemblent à ltqr.net/AB3DEF7.",
      category: "Choisissez le problème.",
      "details-too-long": "Ne dépassez pas 2 000 caractères.",
      "email-invalid": "Vérifiez l’adresse e-mail ou laissez le champ vide.",
      "unknown-code":
        "Nous n’avons pas trouvé ce code. Vérifiez les lettres sous le code. Les codes d’autres services se signalent auprès du service concerné.",
      "rate-limited": "Trop de signalements depuis votre réseau au cours de la dernière heure. Veuillez réessayer plus tard.",
      server: "Une erreur s’est produite de notre côté. Veuillez réessayer dans une minute.",
    },
  },
  footerLink: "Signaler un QR code",
};
export default fr;
