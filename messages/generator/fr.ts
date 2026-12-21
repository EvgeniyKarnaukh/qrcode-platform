const fr = {
  "defaultHeading": "Gratuit QR générateur de code. Des codes qui ne cessent de fonctionner.",
  "defaultIntro": "Faites-en un libre en quelques secondes. Payez une fois pour changer le lien plus tard et voir les scans. Pas d'abonnement.",
  "kindLegend": "Que doit-il ouvrir ?",
  "kinds": {
    "website": "Site web",
    "wifi": "Wi-Fi",
    "contact": "Carte de contact",
    "whatsapp": "WhatsApp",
    "text": "Texte",
    "email": "Email",
    "phone": "Appel téléphonique",
    "sms": "SMS",
    "location": "Localisation"
  },
  "paidTextHint": "S’affiche sur le téléphone après le scan. Une connexion Internet est nécessaire.",
  "fields": {
    "link": {
      "label": "Lien",
      "placeholder": "https://yourcafe.com/menu"
    },
    "ssid": {
      "label": "Nom du réseau (SSID)",
      "placeholder": "Café Invité"
    },
    "security": {
      "label": "Sécurité",
      "wpa": "WPA / WPA2 / WPA3 (la plupart des réseaux)",
      "wep": "WEP (anciens routeurs)",
      "none": "Pas de mot de passe"
    },
    "wifiPassword": {
      "label": "Mot de passe"
    },
    "hidden": {
      "label": "Réseau caché"
    },
    "firstName": {
      "label": "Prénom"
    },
    "lastName": {
      "label": "Nom de famille"
    },
    "contactPhone": {
      "label": "Téléphone",
      "placeholder": "+353 87 123 4567"
    },
    "contactEmail": {
      "label": "Email"
    },
    "company": {
      "label": "société"
    },
    "contactWebsite": {
      "label": "Site web"
    },
    "whatsappPhone": {
      "label": "WhatsApp nombre",
      "hint": "Avec le code de pays",
      "placeholder": "+353 87 123 4567"
    },
    "whatsappMessage": {
      "label": "Message (facultatif)",
      "hint": "Pré-rempli lorsque le chat s'ouvre",
      "placeholder": "Salut ! J'aimerais réserver une table."
    },
    "text": {
      "label": "Texte",
      "hint": "Montré au téléphone tel quel. Fonctionne sans internet. Gardez-le court pour un code plus petit.",
      "placeholder": "Code de porte 4512. Bagade deux fois."
    },
    "emailTo": {
      "label": "Envoyer à",
      "placeholder": "hello@yourcafe.com"
    },
    "emailSubject": {
      "label": "Sujet (facultatif)",
      "placeholder": "Demande de réservation"
    },
    "emailBody": {
      "label": "Message (facultatif)",
      "placeholder": "Bonjour, j'aimerais réserver une table pour deux."
    },
    "phone": {
      "label": "Numéro de téléphone",
      "hint": "Avec le code du pays, donc cela fonctionne aussi pour les visiteurs",
      "placeholder": "+353 87 123 4567"
    },
    "smsPhone": {
      "label": "Numéro de téléphone",
      "placeholder": "+353 87 123 4567"
    },
    "smsMessage": {
      "label": "Message (facultatif)",
      "hint": "Pré-remplie. La personne appuie toujours sur Envoyer.",
      "placeholder": "REJOIGNEZ"
    },
    "latitude": {
      "label": "Latitude, ou coller les deux",
      "hint": "Dans Google Maps, appuyez et maintenez l'endroit, puis copiez les numéros, comme 53.3498, -6.2603",
      "placeholder": "53.3498, -6.2603"
    },
    "longitude": {
      "label": "Longitude",
      "placeholder": "-6.2603"
    }
  },
  "issues": {
    "url": {
      "too-long": "Ce lien est trop long pour un code QR. Utilisez une adresse plus courte.",
      "control-characters": "Le lien a des personnages cachés. Collez-le à nouveau ou tapez-le.",
      "not-http": "Utilisez une adresse web qui commence par https://",
      "not-https": "Utilisez une adresse sécurisée qui commence par https://",
      "credentials": "Supprimer le nom et @ avant l'adresse. Des liens comme celui-ci sont utilisés pour faire semblant de sites de confiance.",
      "incomplete-host": "Ajoutez l'adresse complète, comme https://yourcafe.com",
      "invalid": "Cela ne ressemble pas à une adresse web. Essayez https://yourcafe.com"
    },
    "password-too-short": "WPA Les mots de passe sont au moins 8 caractères.",
    "email-invalid": "Vérifiez l'adresse e-mail, comme anna@yourcafe.com",
    "phone-invalid": "Utilisez le numéro complet avec le code du pays, comme +353 87 123 4567",
    "latitude-invalid": "Latitude est un nombre de -90 à 90, comme 53.3498",
    "longitude-invalid": "Longitude est un nombre de -180 à 180, comme -6.2603",
    "tooLong": "Trop de texte pour un code QR. Racourcis-le."
  },
  "preview": {
    "ready": "Scanner avec votre appareil photo pour le tester",
    "example": "Exemple de code. Remplissez le formulaire pour faire le vôtre.",
    "yourCode": "Votre code QR",
    "exampleCode": "Exemple QR code"
  },
  "download": {
    "png": "Télécharger PNG",
    "svg": "SVG",
    "pdf": "PDF",
    "print": "Imprimer",
    "printTitle": "QR code",
    "layoutLabel": "Taille d'impression",
    "layouts": {
      "a4": "Affiche A4, code 12 cm",
      "a5": "Carte de table A5, code de 8 cm",
      "card": "Carte de visite, code 3,5 cm",
      "stickers": "Feuille d'autocollant A4, 12 codes de 5 cm"
    },
    "formatsNote": "PDF et l'impression sont vectoriels, nets à n'importe quelle taille.",
    "pdfPlainNote": "PDF garde vos couleurs seulement. Pour les formes, le logo et l'utilisation du cadre SVG ou Imprimer."
  },
  "upsell": {
    "title": "Imprimer ceci ? Rendez-le permanent.",
    "text": "Changez le lien après l'impression, voyez les scans et continuez à travailler pour toujours, même si vous arrêtez de nous payer.",
    "cta": "Rendez-le permanent, {price} une fois"
  }
};
export default fr;
