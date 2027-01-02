const messages = {
  "visitor": {
    "service": "Que souhaitez-vous réserver ?",
    "minutes": {
      "one": "{count} minute",
      "other": "{count} minutes"
    },
    "day": "Choisir un jour",
    "time": "Choisir une heure",
    "later": "Jours suivants",
    "earlier": "Jours précédents",
    "zone": "Heures de {zone}",
    "none": "Aucun créneau libre ces jours-là.",
    "details": "Vos informations",
    "name": "Votre nom",
    "email": "E-mail",
    "book": "Réserver",
    "booking": "Réservation…",
    "changeTime": "Changer l’heure",
    "taken": "Ce créneau vient d’être réservé. Choisissez-en un autre.",
    "failed": "La réservation n’a pas été faite. Veuillez réessayer.",
    "tooMany": "Il y a déjà plusieurs réservations avec cette adresse e-mail. Contactez {name}.",
    "notNow": "La réservation en ligne n’est pas disponible pour le moment. Contactez directement {name}.",
    "doneTitle": "C’est réservé",
    "doneText": "Nous vous avons envoyé les détails par e-mail. Vous pouvez y modifier ou annuler.",
    "addCalendar": "Ajouter à mon calendrier",
    "another": "Choisir une autre heure"
  },
  "manage": {
    "title": "Votre réservation",
    "cancel": "Annuler la réservation",
    "ask": "Annuler cette réservation ?",
    "keep": "La garder",
    "cancelled": "Votre réservation est annulée.",
    "past": "Cette réservation ne peut plus être modifiée ici."
  },
  "mailVisitor": {
    "subject": "Votre réservation chez {name} : {when}",
    "manage": "Modifier ou annuler",
    "cancelSubject": "Annulé : {name}, {when}"
  },
  "mailOwner": {
    "subject": "Nouvelle réservation : {visitor}, {when}",
    "text": "Elle est déjà dans votre calendrier.",
    "cancelSubject": "Réservation annulée : {visitor}, {when}",
    "brokenSubject": "Votre calendrier n’est plus connecté",
    "brokenText": "Personne ne peut réserver sur votre page tant que vous ne l’avez pas reconnecté. Les réservations existantes restent dans votre calendrier."
  },
  "owner": {
    "ask1": "Nous voyons quand vous êtes occupé",
    "ask1Hint": "Seulement les heures, jamais leur contenu. Personne ne réserve un créneau déjà pris",
    "ask2": "Nous ajoutons les nouvelles réservations",
    "ask2Hint": "Et nous les retirons si elles sont annulées",
    "ask3": "Vous pouvez déconnecter à tout moment",
    "ask3Hint": "Les réservations déjà faites restent dans votre calendrier",
    "calendar": "Calendrier",
    "hours": "Heures de travail",
    "services": "Prestations",
    "addService": "Ajouter une prestation",
    "serviceName": "Nom de la prestation",
    "duration": "Durée en minutes",
    "price": "Prix, si vous voulez l’afficher",
    "break": "Pause entre les rendez-vous",
    "notice": "Réserver au moins ce délai à l’avance",
    "ahead": "Réserver au plus loin",
    "next": "Prochaine réservation",
    "noNext": "Aucune réservation pour l’instant.",
    "useCalendar": "Votre calendrier",
    "useLink": "Un lien",
    "moved": "Si vous déplacez ou supprimez une réservation dans votre calendrier, prévenez vous-même le visiteur. Dans ce cas, nous ne lui écrivons pas.",
    "broken": "Votre calendrier doit être reconnecté.",
    "missing": {
      "calendar": "Choisissez un calendrier.",
      "service": "Ajoutez au moins une prestation.",
      "name": "Donnez un nom à chaque prestation.",
      "check": "Vérifiez le fuseau horaire, les horaires et les nombres."
    }
  }
};
export default messages;
