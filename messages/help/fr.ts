const copy = {
  "ask": "Comment pouvons-nous vous aider ?",
  "search": "Rechercher dans l’aide",
  "searchExample": "Rechercher, par exemple : imprimer",
  "start": "Pour commencer",
  "nothing": "Aucun résultat. Essayez un autre mot ou écrivez-nous.",
  "write": "Écrivez-nous",
  "writeText": "Une personne répond sous 2 jours ouvrés",
  "next": "À lire ensuite",
  "results": "Articles trouvés : {count}",
  title: "Centre d’aide",
  lead: "Des guides pratiques pour créer, imprimer et gérer vos QR codes.",
  gettingStarted: "Premiers pas",
  design: "Design et impression",
  organization: "Packs et organisation",
  account: "Compte et sécurité",
  allGuides: "Tous les guides",
  openTool: "Ouvrir l’outil",
  moreHelp: "Besoin d’aide supplémentaire ?",
  faq: "Questions fréquentes",
  support: "Contacter l’assistance",
  articles: {
    "make-page": {
      "title": "Créer une page pour votre code",
      "summary": "Présentez votre activité après un scan, sans site web.",
      "steps": [
        "En créant un code permanent, choisissez « Une page que nous créons pour vous ». Ajoutez le nom, un texte court et une image, puis payez ou utilisez un crédit.",
        "Ouvrez le code dans Mes codes et choisissez Modifier. Activez ce dont vous avez besoin : bouton principal, coordonnées, horaires.",
        "Enregistrez et scannez le code. Vous pouvez modifier la page à tout moment, le code imprimé ne change pas."
      ]
    },
    "page-photo": {
      "title": "Utiliser votre photo sur une page",
      "summary": "Remplacez le dessin par une photo de votre lieu ou de votre travail.",
      "steps": [
        "Ouvrez la page dans l’éditeur, choisissez Image et couleur, puis Votre propre photo.",
        "Choisissez un fichier JPG, PNG ou WebP de 12 Mo maximum. Nous recadrons au centre : placez le sujet au milieu.",
        "N’utilisez que des photos que vous avez le droit de publier. Le lieu et l’heure enregistrés par votre téléphone sont supprimés avant le stockage."
      ]
    },
    "receive-requests": {
      "title": "Recevoir des demandes depuis une page",
      "summary": "Activez le formulaire de contact. Pour Business et Agency.",
      "steps": [
        "Dans l’éditeur, activez Formulaire de contact et choisissez les questions. Le nom et un téléphone ou e-mail sont toujours demandés.",
        "Vérifiez l’adresse sous Envoyer les demandes à. Une nouvelle adresse doit d’abord être confirmée par son destinataire.",
        "Faites un essai depuis votre téléphone. Chaque demande arrive par e-mail et reste dans Demandes, où vous pouvez répondre, la marquer comme traitée ou la supprimer."
      ]
    },
    "connect-crm": {
      "title": "Envoyer les demandes à votre CRM",
      "summary": "Transmettez chaque demande avec Zapier ou Make. Pour Business et Agency.",
      "steps": [
        "Créez un webhook dans Make ou Zapier et copiez son adresse. Zapier demande une offre payante, Make en propose une gratuite.",
        "Dans votre compte, ouvrez Connexions, Un autre CRM, collez l’adresse et enregistrez. Sur téléphone, Connexions se trouve sur la page Demandes.",
        "Envoyez une demande de test, puis choisissez votre CRM comme étape suivante dans Make ou Zapier."
      ]
    },
    "booking-link": {
      "title": "Ajouter un bouton de réservation",
      "summary": "Ouvre Calendly, Booksy ou une autre page de réservation. Pour Business et Agency.",
      "steps": [
        "Copiez le lien public de votre page de réservation dans le service que vous utilisez.",
        "Dans l’éditeur, activez Bouton de réservation, collez le lien et choisissez le texte.",
        "Enregistrez, scannez le code et touchez le bouton. Les réservations se font et restent dans votre service, pas chez nous."
      ]
    },
    "page-after-plan": {
      "title": "Que devient une page quand une offre se termine",
      "summary": "La page reste. Seuls le formulaire et la réservation sont masqués.",
      "steps": [
        "Le code imprimé ouvre toujours votre page, avec nom, texte, boutons de contact et horaires. Vous pouvez encore les modifier.",
        "Le formulaire et le bouton de réservation disparaissent, et les nouvelles demandes s’arrêtent. Vos réglages ne sont pas perdus.",
        "Les demandes passées restent dans votre compte : vous pouvez les lire, les télécharger et les supprimer. Reprenez l’offre et tout revient."
      ]
    },
    "create-free": {
      title: "Créer un QR code gratuit",
      summary: "Créez un code statique sans compte ni paiement.",
      steps: [
        "Ouvrez le générateur gratuit et choisissez ce que le code doit ouvrir.",
        "Remplissez les champs demandés. L’aperçu se met à jour pendant la saisie.",
        "Testez le code avec votre téléphone, puis choisissez PNG, SVG, PDF ou « Imprimer ». Un code statique ne peut plus être modifié après l’impression.",
      ],
    },
    "create-permanent": {
      title: "Créer un QR code permanent",
      summary: "Payez une seule fois pour un code modifiable après l’impression.",
      steps: [
        "Ouvrez le formulaire de code permanent et choisissez le type de contenu. Pour un site web, saisissez un lien HTTPS sécurisé.",
        "Ajoutez un nom si vous le souhaitez et choisissez un design. Lisez et acceptez les Conditions et consentez à la livraison immédiate.",
        "Payez en toute sécurité ou utilisez un crédit disponible. Téléchargez le code, puis connectez-vous avec l’adresse e-mail de l’achat pour le gérer.",
      ],
    },
    "sign-in": {
      title: "Se connecter à son compte",
      summary: "Utilisez un lien e-mail à usage unique au lieu d’un mot de passe.",
      steps: [
        "Ouvrez la page de connexion et saisissez l’adresse e-mail utilisée pour acheter vos codes.",
        "Choisissez « Recevoir un lien de connexion » et ouvrez l’e-mail sur cet appareil. S’il n’arrive pas, regardez dans les courriers indésirables.",
        "Ouvrez le lien une seule fois, dans l’heure. S’il a expiré ou a déjà servi, demandez-en un nouveau.",
      ],
    },
    "edit-destination": {
      title: "Modifier le lien d’un code imprimé",
      summary: "Changez la destination sans remplacer le QR code imprimé.",
      steps: [
        "Connectez-vous et trouvez le code de site web permanent dans « Mes codes ».",
        "Ouvrez le code. Choisissez Modifier, saisissez la nouvelle adresse HTTPS, puis enregistrez.",
        "Attendez environ une minute, puis scannez le code imprimé pour vérifier la nouvelle destination.",
      ],
    },
    "edit-content": {
      title: "Modifier le contenu hébergé d’un QR code",
      summary: "Mettez à jour un code permanent qui ouvre un contact, un texte ou un autre contenu hébergé.",
      steps: [
        "Trouvez dans « Mes codes » le code permanent qui ouvre un contenu hébergé.",
        "Ouvrez le code. Choisissez « Modifier le contenu » et mettez à jour les champs de ce type.",
        "Enregistrez, puis testez le code d’origine. Son image reste identique et les personnes qui le scannent voient le contenu à jour.",
      ],
    },
    "style-qr-code": {
      title: "Personnaliser l’apparence d’un QR code",
      summary: "Réglez les couleurs, les formes, le logo et le cadre sans changer la destination.",
      steps: [
        "Dans le générateur, choisissez un style prêt à l’emploi ou ouvrez « Autres réglages » pour chaque option.",
        "Gardez un code foncé sur un fond clair. N’ajoutez un logo ou un cadre que si l’aperçu reste lisible.",
        "Pour un code permanent existant, ouvrez-le dans « Mes codes », choisissez « Design », ajustez, enregistrez et téléchargez la nouvelle image.",
      ],
    },
    "download-qr-code": {
      title: "Télécharger l’image d’un QR code",
      summary: "Choisissez le format d’image ou de document qui vous convient.",
      steps: [
        "Remplissez le formulaire du générateur ou ouvrez un code acheté dans « Mes codes ».",
        "Choisissez « Télécharger PNG » pour une image ou SVG pour un dessin redimensionnable.",
        "Pour PDF et Imprimer, ouvrez « PDF et impression » sur un code acheté. Le PDF ne garde que les couleurs. Pour les formes, le logo et le cadre, utilisez SVG ou Imprimer.",
      ],
    },
    "print-qr-code": {
      title: "Imprimer un QR code",
      summary: "Préparez un QR code pour une affiche, un chevalet ou une planche d’autocollants.",
      steps: [
        "Dans le générateur gratuit, ou après avoir ouvert un code puis « PDF et impression » dans « Mes codes », choisissez le format d’impression (A4, A5, carte de visite ou autocollants), puis PDF ou « Imprimer ».",
        "Pour votre propre maquette, téléchargez le SVG ou le PNG et placez-le dedans.",
        "Gardez la marge vide autour du code, imprimez un essai en taille réelle et scannez-le avant le tirage.",
      ],
    },
    "test-qr-code": {
      title: "Tester un QR code",
      summary: "Vérifiez la lisibilité avec un vrai téléphone avant d’imprimer.",
      steps: [
        "Terminez votre code et regardez l’aperçu ainsi que les avertissements sur le contraste ou le scan.",
        "Scannez l’aperçu à l’écran avec l’appareil photo d’un téléphone et vérifiez le lien ou le contenu.",
        "Imprimez un exemplaire en taille réelle et testez-le sous un éclairage normal. S’il ne se scanne pas, agrandissez le code, choisissez des couleurs plus foncées ou retirez les décorations.",
      ],
    },
    "buy-pack": {
      title: "Acheter un pack de codes",
      summary: "Ajoutez en un seul paiement des crédits de codes permanents à votre compte.",
      steps: [
        "Ouvrez la page des packs et choisissez 10 ou 50 codes.",
        "Lisez le prix et les Conditions, consentez à la livraison immédiate et choisissez le bouton d’achat.",
        "Terminez le paiement. Connectez-vous avec l’adresse e-mail du paiement pour voir vos crédits dans « Mes codes ». Les crédits n’expirent pas.",
      ],
    },
    "use-credits": {
      title: "Créer un code avec un crédit",
      summary: "Utilisez un crédit au lieu de payer un nouveau code.",
      steps: [
        "Connectez-vous avec l’adresse e-mail associée aux crédits.",
        "Dans Mes codes, choisissez Nouveau code, puis Un seul code, et remplissez les champs.",
        "Choisissez « Utiliser 1 crédit » au lieu du bouton de paiement. Téléchargez le code et gérez-le dans « Mes codes ».",
      ],
    },
    "bulk-csv": {
      title: "Créer des codes en série avec un CSV",
      summary: "Créez plusieurs codes de site web permanents avec vos crédits.",
      steps: [
        "Connectez-vous et choisissez Nouveau code, puis Plusieurs codes à la fois dans Mes codes.",
        "Importez un CSV de 1 000 lignes au maximum avec une colonne url ou link et, si vous le souhaitez, une colonne name, ou collez un lien par ligne. Chaque lien doit être en HTTPS.",
        "Vérifiez la liste contrôlée, corrigez les lignes signalées et créez les codes avec un crédit par ligne. Choisissez Tout télécharger pour obtenir le ZIP avec les images SVG et PNG, le tableau des liens et un rapport PDF.",
      ],
    },
    "find-codes": {
      title: "Retrouver des codes dans le tableau de bord",
      summary: "Recherchez et filtrez rapidement vos codes permanents, archives comprises.",
      steps: [
        "Connectez-vous et ouvrez Mes codes. Sur un téléphone, appuyez sur l’icône de recherche.",
        "Saisissez un nom, un code court ou une destination dans le champ de recherche. Les résultats se mettent à jour pendant la saisie.",
        "Filtrez par dossier, étiquette ou état. Choisissez « Effacer » pour revoir toute la liste. Dépliez la section « Archivés » si besoin.",
      ],
    },
    "organize-codes": {
      title: "Classer les codes par dossiers et étiquettes",
      summary: "Regroupez vos codes sans toucher aux liens imprimés.",
      steps: [
        "Ouvrez Mes codes, puis le bouton rond du compte et Dossiers et étiquettes.",
        "Choisissez Nouveau dossier ou Nouvelle étiquette. Ouvrez une étiquette pour la renommer ou la supprimer.",
        "Ouvrez le code, puis son menu à trois points et Dossier et étiquettes. Sélectionnez au plus un dossier et les étiquettes voulues, puis enregistrez. Supprimer une étiquette ne supprime pas les codes.",
      ],
    },
    "archive-code": {
      title: "Archiver ou réactiver un code",
      summary: "Masquez un code de la liste active sans l’arrêter.",
      steps: [
        "Ouvrez le code dans Mes codes et choisissez Archiver dans son menu à trois points.",
        "Le code continue de rediriger. Retrouvez-le dans la section « Archivés » ou avec le filtre d’état « Archivés ».",
        "Choisissez Réactiver dans le menu à trois points pour le remettre dans la liste active.",
      ],
    },
    "export-data": {
      title: "Exporter vos codes et vos données",
      summary: "Gardez votre propre copie des liens courts, des destinations et des commandes.",
      steps: [
        "Connectez-vous et ouvrez le menu rond du compte dans Mes codes, puis Tout télécharger.",
        "Choisissez « Codes, CSV » pour un tableur ou « Codes et commandes, JSON » pour les codes et les commandes.",
        "Choisissez Toutes les images, ZIP pour obtenir aussi les images et le tableau des liens.",
      ],
    },
    receipts: {
      title: "Obtenir un reçu ou une facture avec TVA",
      summary: "Retrouvez et imprimez le reçu d’un achat.",
      steps: [
        "Si besoin, indiquez votre entreprise et votre numéro de TVA lors du paiement.",
        "Connectez-vous avec l’adresse utilisée au paiement et choisissez les reçus dans le menu rond du compte.",
        "Ouvrez l’achat concerné, puis choisissez Enregistrer en PDF. Pour un achat vendu par Link, ouvrez la facture de Link.",
      ],
    },
    "scan-statistics": {
      title: "Voir ou désactiver les statistiques de scans",
      summary: "Consultez le nombre de scans par jour ou désactivez le comptage d’un code.",
      steps: [
        "Dans Mes codes, ouvrez un code permanent et choisissez ses statistiques de scans.",
        "Choisissez une période et consultez les totaux par jour, pays, appareil et système. Les jours sont en UTC.",
        "Ouvrez le menu à trois points et choisissez Ne plus compter les scans. Confirmez pour arrêter le comptage des nouveaux scans sans arrêter le code. Choisissez Compter à nouveau les scans pour reprendre. Gérez les e-mails hebdomadaires dans le même menu.",
      ],
    },
    "manage-subscription": {
      title: "Gérer ou résilier un abonnement",
      summary: "Changez d’offre Business ou Agency sans perdre vos codes.",
      steps: [
        "Connectez-vous et ouvrez le menu rond du compte dans Mes codes pour trouver votre offre.",
        "Choisissez votre offre dans ce menu pour l’ouvrir. Vous pouvez y changer d’offre ou de carte, ou résilier et confirmer.",
        "Si vous résiliez, les outils de l’offre restent disponibles jusqu’à la fin de la période payée. Vos codes et vos crédits non utilisés restent à vous.",
      ],
    },
    "report-abuse": {
      title: "Signaler un QR code dangereux",
      summary: "Prévenez-nous si l’un de nos codes mène à un contenu dangereux.",
      steps: [
        "Ouvrez « Signaler un QR code » en bas de page. Saisissez le lien court imprimé sous le code.",
        "Choisissez un motif et décrivez ce qui s’est passé si vous le souhaitez. Ajoutez votre e-mail si vous voulez une réponse.",
        "Choisissez « Envoyer le signalement ». Une personne examine les signalements sous 24 heures. Si vous avez saisi vos identifiants sur le site dangereux, changez votre mot de passe. Si vous avez saisi des données de paiement, contactez votre banque.",
      ],
    },
  },
};
export default copy;
