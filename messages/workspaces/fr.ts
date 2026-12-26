const fr = {
  inviteScreen: {
    "title": "Rejoindre l’équipe",
    "leadAdmin": "{inviter} vous invite à gérer ses codes QR en tant qu’administrateur.",
    "leadEditor": "{inviter} vous invite à modifier ses codes QR.",
    "leadViewer": "{inviter} vous invite à consulter ses codes QR et leurs scans.",
    "join": "Rejoindre",
    "joinAs": "Vous rejoignez l’équipe avec {email}",
    "signIn": "Se connecter pour rejoindre",
    "joined": "Vous faites partie de l’équipe."
  },
  transferScreen: {
    "title": "Ce code peut être à vous",
    "lead": "{sender} vous donne « {name} ». Vous décidez de ce qu’il ouvre, et il fonctionne à vie.",
    "signIn": "Se connecter pour accepter"
  },
  linkScreen: {
    "expired": "Ce lien ne fonctionne plus"
  },

  roles: { owner: "Propriétaire", admin: "Administrateur", editor: "Éditeur", viewer: "Lecteur" },
  errors: {
    signedOut: "Votre session a expiré. Connectez-vous de nouveau.",
    notAllowed: "Votre rôle dans ce compte ne vous permet pas d’effectuer cette action.",
    noTeamPlan: "Les équipes sont incluses dans les offres Business et Agency.",
    noClientPlan: "Les espaces clients sont inclus dans l’offre Agency.",
    seatsFull: "Toutes les places de votre offre sont occupées. Retirez d’abord un membre ou une invitation en attente.",
    clientsFull: "Tous les espaces clients de votre offre sont utilisés. Archivez d’abord un client.",
    badEmail: "Saisissez une adresse e-mail valide.",
    badName: "Saisissez un nom de 1 à 80 caractères.",
    badRole: "Choisissez un rôle.",
    selfInvite: "Il s’agit de votre propre adresse e-mail.",
    alreadyMember: "Cette personne fait déjà partie de l’équipe.",
    notFound: "Nous n’avons pas trouvé cet élément.",
    codeNotTransferable: "Seul un code fonctionnel appartenant à ce compte peut être transféré.",
    failed: "Une erreur s’est produite. Veuillez réessayer.",
  },
  invite: {
    metaTitle: "Rejoindre une équipe | Lifetime QR Code",
    wrongEmail: "Cette invitation est destinée à {email}, mais vous êtes connecté avec {current}. Déconnectez-vous, puis reconnectez-vous avec {email}.",
    invalid: "Ce lien d’invitation n’est plus valide. Demandez une nouvelle invitation.",
    seatsFull: "Toutes les places de cette équipe sont actuellement occupées. Demandez à la personne qui vous a invité de libérer une place.",
  },
  transfer: {
    metaTitle: "Recevoir un QR code | Lifetime QR Code",
    note: "Les exemplaires imprimés continuent de fonctionner pendant et après le transfert. Rien ne change pour les personnes qui scannent le code.",
    accept: "Accepter le code",
    accepted: "Le code se trouve maintenant dans votre compte.",
    wrongEmail: "Ce code est proposé à {email}, mais vous êtes connecté avec {current}. Déconnectez-vous, puis reconnectez-vous avec {email}.",
    invalid: "Ce lien de transfert n’est plus valide. Demandez-en un nouveau à l’expéditeur.",
  },
  emails: {
    inviteSubject: "{inviter} vous invite à rejoindre son équipe sur Lifetime QR Code",
    invitePreheader: "Acceptez l’invitation dans les 7 jours pour travailler sur les QR codes de l’équipe.",
    inviteHeading: "Vous êtes invité à rejoindre une équipe",
    inviteIntro: "{inviter} vous invite à travailler sur les QR codes de l’équipe sur Lifetime QR Code avec le rôle {role}.",
    inviteCta: "Accepter l’invitation",
    inviteExpiry: "Le lien est valable 7 jours. Connectez-vous avec cette adresse e-mail ({email}) pour accepter.",
    transferSubject: "{sender} vous cède un QR code",
    transferPreheader: "Acceptez le code dans les 14 jours, et il vous appartiendra à vie.",
    transferHeading: "Un QR code permanent pour vous",
    transferIntro: "{sender} souhaite vous céder le code {shortLink}. Une fois accepté, il est transféré sur votre compte et vous pouvez modifier sa destination.",
    transferCta: "Accepter le code",
    transferExpiry: "Le lien est valable 14 jours. Connectez-vous avec cette adresse e-mail ({email}) pour accepter. Les exemplaires imprimés continuent de fonctionner.",
    ignore: "Vous n’attendiez pas ce message ? Vous pouvez l’ignorer.",
  },
};
export default fr;
