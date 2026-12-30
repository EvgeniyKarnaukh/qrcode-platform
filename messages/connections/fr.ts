const messages = {
  "title": "Connexions",
  "intro": "Les demandes et réservations arrivent dans les outils que vous utilisez déjà.",
  "calendar": "Calendrier",
  "crm": "CRM",
  "on": "Activé",
  "paused": "En pause",
  "broken": "À vérifier",
  "inPlans": "Les connexions font partie de Business et Agency.",
  "seePrices": "Voir les prix",
  "book": {
    "other": "Une autre page de réservation",
    "otherHint": "Collez un lien : Calendly, Booksy et autres",
    "label": "Réserver",
    "link": "Lien de réservation",
    "where": "À régler sur chaque page : ouvrez la page et activez le bouton de réservation."
  },
  "hook": {
    "title": "Un autre CRM",
    "hint": "Via Zapier ou Make",
    "address": "Adresse du webhook",
    "make1": "Dans Make, créez un scénario et ajoutez « Webhooks », « Custom webhook ».",
    "zapier1": "Dans Zapier, créez un Zap qui commence par « Webhooks by Zapier », « Catch Hook ».",
    "step2": "Copiez l’adresse obtenue et collez-la ci-dessus.",
    "step3": "Envoyez une demande de test, puis choisissez votre CRM comme étape suivante.",
    "cost": "Zapier demande une offre payante pour cela. Make en propose une gratuite."
  },
  "test": {
    "button": "Envoyer une demande de test",
    "ok": "Bien reçue.",
    "failed": "Elle n’est pas arrivée. Vérifiez l’adresse."
  },
  "secret": {
    "title": "Clé de signature",
    "text": "Pour les développeurs : elle prouve que la demande vient de nous.",
    "show": "Afficher"
  },
  "error": {
    "address": "Collez une adresse complète commençant par https://",
    "blocked": "Nous ne pouvons pas utiliser cette adresse."
  },
  "last": "Dernière demande : {time}",
  "save": "Enregistrer",
  "disconnect": {
    "button": "Déconnecter",
    "title": "Déconnecter {service} ?",
    "text": "Les nouvelles demandes n’y seront plus envoyées. Elles arrivent toujours ici et par e-mail."
  },
  "mail": {
    "subject": "{service} n’accepte pas vos demandes",
    "text": "Aucune demande n’est perdue : elles sont toutes dans votre compte. Ouvrez Connexions et vérifiez celle-ci.",
    "button": "Ouvrir Connexions"
  },
  "direct": {
    "connect": "Connecter {service}",
    "continue": "Continuer avec {service}",
    "notNow": "Pas maintenant",
    "willAsk": "{service} vous demandera de vous connecter et d’autoriser l’accès.",
    "ask1": "Chaque demande devient un contact ou un prospect",
    "ask1Hint": "Avec le message en note",
    "ask2": "Nous ne supprimons et n’écrasons rien",
    "ask2Hint": "Nous cherchons d’abord un contact existant par e-mail",
    "ask3": "Vous pouvez déconnecter à tout moment",
    "ask3Hint": "Les contacts déjà créés restent dans {service}",
    "connected": "Connecté",
    "auto": "Chaque nouvelle demande part automatiquement vers {service}.",
    "toName": "Nom du contact",
    "toNote": "Note",
    "pageName": "Nom de la page",
    "toSource": "Source",
    "testMade": "Nous avons ajouté un contact de test « {name} ». Vous pouvez le supprimer dans {service}.",
    "handedOver": "Transmise"
  },
  "reason": {
    "denied": "L’accès n’a pas été autorisé. Rien n’a changé.",
    "expired": "Cela a pris trop de temps. Reconnectez-vous.",
    "signInAgain": "{service} n’accepte plus notre accès. Reconnectez-vous.",
    "noAnswer": "{service} n’a pas répondu. Nous allons réessayer.",
    "rejected": "{service} n’a pas accepté cette demande. Vérifiez-y les champs obligatoires."
  },
  "salesforce": {
    "id": "ID d’organisation Salesforce",
    "step1": "Dans Salesforce, ouvrez Setup, Company Information, et copiez l’Organization ID.",
    "step2": "Activez Web-to-Lead et laissez la vérification reCAPTCHA désactivée.",
    "note": "Salesforce accepte ainsi jusqu’à 500 prospects par jour et ne confirme pas chacun.",
    "testSent": "Nous avons envoyé un prospect de test nommé « {name} ». Salesforce ne le confirme pas, cherchez-le donc parmi vos prospects.",
    "repeats": "Salesforce crée un nouveau prospect pour chaque demande. Ses propres règles de doublons décident du sort des répétitions."
  }
};
export default messages;
