const fr = {
  breadcrumbHome: "Accueil",
  stepsHeading: "Comment faire",
  faqHeading: "Questions",
  typesHeading: "Tous les types de QR codes gratuits",
  usesHeading: "Des QR codes pour votre entreprise",
  directoryIntro: "Chaque type est gratuit, sans inscription ni filigrane. Téléchargez en PNG, SVG ou PDF prêt à imprimer.",
  pages: {
    "url-qr-code-generator": {
      kind: "website",
      group: "type",
      nav: "Site web / URL",
      title: "Créer un QR code pour un lien, gratuit, sans inscription",
      description:
        "Transformez un lien en QR code gratuit. Sans inscription, filigrane ni expiration. PNG, SVG ou PDF prêt à imprimer ; testez-le avant l’impression.",
      h1: "Générateur de QR code URL gratuit",
      intro: "Collez un lien et obtenez un QR code qui l’ouvre. Gratuit, sans compte, et il n’expire jamais.",
      steps: [
        "Collez l’adresse web complète, qui commence par https://",
        "Scannez l’aperçu avec l’appareil photo de votre téléphone pour vérifier que la bonne page s’ouvre.",
        "Téléchargez en PNG pour les écrans, en SVG pour les graphistes ou en PDF pour l’impression.",
      ],
      sections: [
        {
          heading: "Statique ou permanent : choisissez avant d’imprimer",
          paragraphs: [
            "Un code URL gratuit enregistre le lien dans l’image. Il fonctionne sans nous, pour toujours, mais ne pourra jamais mener ailleurs. Si la page change d’adresse, le code ne sert plus à rien.",
            "Un code permanent contient à la place un lien court à nous. Vous pouvez changer sa destination à tout moment et voir combien de fois il est scanné. Nos conditions garantissent qu’il continue de fonctionner même si vous cessez de payer.",
          ],
        },
        {
          heading: "Un lien plus court donne un meilleur code",
          paragraphs: [
            "Chaque caractère ajoute des carrés. Un long lien avec des paramètres de suivi donne un code dense, plus difficile à scanner de loin. Retirez l’inutile avant d’imprimer ou utilisez un code permanent : son lien court garde une image simple, quelle que soit la destination.",
          ],
        },
      ],
      faq: [
        {
          q: "Un QR code URL gratuit expire-t-il ?",
          a: "Non. Le lien est écrit dans l’image elle-même. Rien, de notre côté, ne peut expirer ou être désactivé.",
        },
        {
          q: "Puis-je changer le lien après l’impression ?",
          a: "Pas avec un code gratuit. Si l’adresse risque de changer, choisissez un code permanent : vous pourrez le modifier à tout moment.",
        },
        {
          q: "Suivez-vous les personnes qui scannent mon code gratuit ?",
          a: "Non. Un code gratuit ouvre votre lien directement, sans passer par nos serveurs.",
        },
      ],
    },
    "wifi-qr-code-generator": {
      kind: "wifi",
      group: "type",
      nav: "Wi-Fi",
      title: "QR code Wi-Fi gratuit : vos invités connectés en un scan",
      description:
        "Créez un QR code Wi-Fi gratuit : vos invités se connectent sans taper le mot de passe. Pour iPhone et Android. Sans inscription, PDF prêt à imprimer.",
      h1: "Générateur de QR code Wi-Fi gratuit",
      intro: "Vos invités visent le code, touchent Se connecter et sont en ligne. Fini les longs mots de passe à taper.",
      steps: [
        "Saisissez le nom du réseau exactement comme sur votre téléphone, majuscules comprises.",
        "Choisissez le type de sécurité (la plupart des box utilisent WPA2 ou WPA3) et saisissez le mot de passe.",
        "Scannez l’aperçu pour vous connecter, puis imprimez le code pour le comptoir, la chambre ou la porte du frigo.",
      ],
      sections: [
        {
          heading: "Compatible avec iPhone et Android",
          paragraphs: [
            "Le code utilise le format Wi-Fi que les appareils photo de l’iPhone (iOS 11 et versions suivantes) et d’Android lisent directement. Aucune application n’est nécessaire.",
            "Votre mot de passe n’est enregistré que dans l’image. Nous ne le voyons jamais : le code est créé dans votre navigateur.",
          ],
        },
        {
          heading: "Vous avez changé de mot de passe ?",
          paragraphs: [
            "Un code Wi-Fi contient le mot de passe lui-même. Après un changement, il faut donc en imprimer un nouveau. Séparez le réseau des invités de celui de vos caisses et de vos caméras.",
          ],
        },
      ],
      faq: [
        {
          q: "Est-il sûr de mettre mon mot de passe Wi-Fi dans un QR code ?",
          a: "Toute personne qui le scanne peut se connecter, exactement comme si elle lisait le mot de passe sur une carte. Pour un code affiché en public, utilisez un réseau invité.",
        },
        {
          q: "Pourquoi mon téléphone ne propose-t-il pas de se connecter ?",
          a: "Vérifiez le nom du réseau et le type de sécurité. Les majuscules comptent, et un mot de passe WPA doit comporter au moins 8 caractères.",
        },
        {
          q: "Est-ce que cela fonctionne avec un réseau masqué ?",
          a: "Oui. Cochez « Réseau masqué » pour que les téléphones le recherchent.",
        },
      ],
    },
    "vcard-qr-code-generator": {
      kind: "contact",
      group: "type",
      nav: "Contact (vCard)",
      title: "QR code vCard pour carte de visite, gratuit",
      description:
        "Créez un code vCard gratuit avec vos coordonnées. Un téléphone compatible propose de les enregistrer. Sans inscription ; PDF pour impression.",
      h1: "Générateur de QR code vCard gratuit",
      intro: "Un téléphone compatible propose d'enregistrer vos coordonnées après le scan, sans les ressaisir.",
      steps: [
        "Remplissez les informations à enregistrer. Laissez le reste vide.",
        "Scannez l’aperçu : votre téléphone devrait proposer de créer un contact.",
        "Téléchargez le PDF carte de visite ou le SVG pour votre imprimeur ou votre graphiste.",
      ],
      sections: [
        {
          heading: "Moins de champs, un scan plus facile",
          paragraphs: [
            "Un code vCard grossit avec chaque champ. Le nom, le mobile, l’e-mail et le site web tiennent sans problème sur une carte de visite, en 2 à 3 cm. N’ajoutez l’entreprise que si elle aide à vous retrouver.",
          ],
        },
        {
          heading: "Vos coordonnées restent chez vous",
          paragraphs: [
            "La fiche est créée dans votre navigateur et enregistrée dans l’image. Rien ne nous est envoyé, et le code continue de fonctionner même si ce site disparaît.",
          ],
        },
      ],
      faq: [
        {
          q: "Quels téléphones lisent un QR code vCard ?",
          a: "L’appareil photo de l’iPhone et de la plupart des téléphones Android l’ouvre comme un nouveau contact.",
        },
        {
          q: "Puis-je changer mon numéro plus tard ?",
          a: "Pas dans une vCard statique : il faut imprimer un nouveau code. Si vous changez souvent de poste, faites plutôt pointer un code permanent vers une page de profil en ligne.",
        },
      ],
    },
    "whatsapp-qr-code-generator": {
      kind: "whatsapp",
      group: "type",
      nav: "WhatsApp",
      title: "QR code WhatsApp : ouvrez une discussion en un scan",
      description:
        "QR code WhatsApp gratuit : ouvrez une discussion avec votre numéro et un message prêt. Pour boutiques, restaurants et services. Sans inscription ni filigrane.",
      h1: "Générateur de QR code WhatsApp gratuit",
      intro: "Vos clients scannent et arrivent dans une discussion WhatsApp avec vous, message déjà écrit.",
      steps: [
        "Saisissez votre numéro WhatsApp avec l’indicatif du pays, par exemple +33 6 12 34 56 78.",
        "Ajoutez un message prêt à envoyer, par exemple : Bonjour ! Je voudrais réserver une table.",
        "Scannez pour tester, puis imprimez le code sur la porte, le ticket ou le sac de livraison.",
      ],
      sections: [
        {
          heading: "Commencez par un message prérempli",
          paragraphs: [
            "On sait rarement quoi écrire en premier. Un court message, comme une demande de réservation ou une question sur un produit, lance la conversation. Il reste modifiable avant l’envoi.",
          ],
        },
        {
          heading: "Compatible avec WhatsApp Business",
          paragraphs: [
            "Le code utilise le lien wa.me de WhatsApp pour les comptes personnels et Business. Testez-le sur un téléphone équipé de WhatsApp.",
          ],
        },
      ],
      faq: [
        {
          q: "Pourquoi m’indique-t-on que le numéro n’est pas sur WhatsApp ?",
          a: "Utilisez le numéro international complet, sans le zéro initial du format local, par exemple +33 6 et non 06.",
        },
        {
          q: "Puis-je changer le numéro plus tard ?",
          a: "Un code gratuit ne peut pas changer. Si le numéro risque de changer, utilisez un code permanent qui mène au lien wa.me et modifiez-le au besoin.",
        },
      ],
    },
    "text-qr-code-generator": {
      kind: "text",
      group: "type",
      nav: "Texte simple",
      title: "QR code texte gratuit : fonctionne sans Internet",
      description:
        "Mettez du texte dans un QR code gratuit : consignes, code de porte, numéro de série. Lisible sans Internet. Sans inscription, en PNG, SVG et PDF.",
      h1: "Générateur de QR code texte gratuit",
      intro: "Une courte consigne, un code ou une note qui s’affiche sur le téléphone sans Internet.",
      steps: [
        "Saisissez ou collez le texte. Plus il est court, mieux c’est : sous 300 caractères, il se scanne facilement.",
        "Scannez l’aperçu pour voir exactement ce que les gens liront.",
        "Téléchargez le code et imprimez-le là où l’information est utile.",
      ],
      sections: [
        {
          heading: "Quand le texte simple est le bon choix",
          paragraphs: [
            "Utilisez du texte là où il n’y a pas de réseau (sous-sols, bateaux, sites isolés), pour des numéros de série et des étiquettes d’inventaire, ou pour des consignes qui ne doivent jamais dépendre d’un site en ligne.",
          ],
        },
        {
          heading: "Toutes les langues, tous les alphabets",
          paragraphs: [
            "Le texte est enregistré en UTF-8. Les accents et les écritures cyrillique, grecque et asiatiques s’affichent exactement comme saisis sur les téléphones récents.",
          ],
        },
      ],
      faq: [
        {
          q: "Quelle quantité de texte tient dans un QR code ?",
          a: "Environ 2 300 octets avec la correction M par défaut (moins avec un logo ; un caractère peut occuper plusieurs octets). Testez votre code. Pour un long texte, préférez un lien vers une page.",
        },
        {
          q: "Le téléphone a-t-il besoin d’Internet ?",
          a: "Non. Le texte se trouve dans l’image et s’affiche aussitôt.",
        },
      ],
    },
    "email-qr-code-generator": {
      kind: "email",
      group: "type",
      nav: "E-mail",
      title: "QR code e-mail gratuit avec objet et message",
      description:
        "QR code gratuit : ouvrez un e-mail avec votre adresse, l’objet et le message remplis. Pour avis, réservations et assistance. Sans inscription.",
      h1: "Générateur de QR code e-mail gratuit",
      intro: "Un scan ouvre un nouvel e-mail à votre adresse, avec l’objet et le message déjà remplis.",
      steps: [
        "Saisissez l’adresse qui doit recevoir les e-mails.",
        "Ajoutez un objet pour les trier, par exemple Avis table 12.",
        "Scannez pour vérifier que votre messagerie s’ouvre, puis téléchargez et imprimez.",
      ],
      sections: [
        {
          heading: "L’objet vous dit d’où vient le message",
          paragraphs: [
            "Créez un code par endroit, avec un objet différent : Avis vitrine, Avis ticket. Votre boîte de réception vous montre alors quel emplacement marche le mieux, sans aucun suivi.",
          ],
        },
      ],
      faq: [
        {
          q: "Quelle application de messagerie s’ouvre ?",
          a: "Celle définie par défaut sur le téléphone : Mail sur iPhone, généralement Gmail sur Android.",
        },
        {
          q: "L’e-mail part-il automatiquement ?",
          a: "Non. La personne voit l’e-mail rempli et décide de l’envoyer ou non.",
        },
      ],
    },
    "phone-qr-code-generator": {
      kind: "phone",
      group: "type",
      nav: "Appel téléphonique",
      title: "QR code pour numéro de téléphone : appel en un scan",
      description:
        "QR code gratuit : ouvre l’application Téléphone avec votre numéro prêt à appeler. Pour panneaux, véhicules, flyers et vitrines. Sans inscription ni filigrane ; PDF.",
      h1: "Générateur de QR code téléphone gratuit",
      intro: "Un scan et le téléphone est prêt à vous appeler. Rien à taper, aucun chiffre faux.",
      steps: [
        "Saisissez le numéro avec l’indicatif du pays, pour qu’il fonctionne aussi pour les visiteurs étrangers.",
        "Scannez l’aperçu : l’application Téléphone devrait s’ouvrir avec votre numéro.",
        "Imprimez le code sur le véhicule, le panneau ou le flyer.",
      ],
      sections: [
        {
          heading: "Idéal là où les gens sont pressés",
          paragraphs: [
            "Un code téléphonique préremplit le numéro saisi. La personne décide quand appeler ; vérifiez le numéro avant impression.",
          ],
        },
      ],
      faq: [
        {
          q: "L’appel part-il tout de suite ?",
          a: "Sur un téléphone compatible, le composeur s'ouvre avec le numéro ; la personne choisit d'appeler ou non.",
        },
        {
          q: "Puis-je utiliser un numéro fixe ?",
          a: "Oui. Tous les numéros que l’on peut composer fonctionnent, mobiles ou fixes.",
        },
      ],
    },
    "sms-qr-code-generator": {
      kind: "sms",
      group: "type",
      nav: "SMS",
      title: "QR code SMS gratuit : un message en un scan",
      description:
        "QR code SMS gratuit : ouvre un message avec votre numéro et le texte remplis. Pour inscriptions, votes, mots-clés et assistance. Sans inscription.",
      h1: "Générateur de QR code SMS gratuit",
      intro: "Un scan et un SMS pour vous est prêt à partir, texte déjà écrit.",
      steps: [
        "Saisissez le numéro de téléphone ou le numéro court qui reçoit les messages.",
        "Ajoutez le message, par exemple un mot-clé comme INSCRIPTION.",
        "Testez le code avec votre téléphone, puis imprimez-le.",
      ],
      sections: [
        {
          heading: "Des mots-clés sans faute de frappe",
          paragraphs: [
            "Un code peut préremplir le mot-clé exact pour éviter à la personne de le saisir.",
          ],
        },
      ],
      faq: [
        {
          q: "Le message part-il automatiquement ?",
          a: "Non. L’application de messages s’ouvre avec tout de rempli, et la personne appuie sur Envoyer.",
        },
        {
          q: "Est-ce que cela coûte quelque chose à la personne ?",
          a: "Le tarif SMS habituel de son forfait s’applique, comme si elle tapait le message.",
        },
      ],
    },
    "location-qr-code-generator": {
      kind: "location",
      group: "type",
      nav: "Lieu",
      title: "QR code de localisation : un point précis sur la carte",
      description:
        "QR code gratuit qui ouvre un point précis sur la carte à partir de coordonnées. Pour entrées, parkings, événements et livraisons. iPhone et Android.",
      h1: "Générateur de QR code de localisation gratuit",
      intro: "Guidez les gens à l’endroit exact : la bonne entrée, le parking, le point de rendez-vous.",
      steps: [
        "Dans Google Maps, appuyez longuement sur l’endroit exact et copiez les deux nombres affichés.",
        "Collez-les dans le premier champ. Nous les séparons pour vous.",
        "Scannez l’aperçu pour vérifier le point sur la carte, puis imprimez.",
      ],
      sections: [
        {
          heading: "Pourquoi un lien de carte et non geo:",
          paragraphs: [
            "Le générateur utilise un lien Google Maps avec vos coordonnées, qui peut s'ouvrir dans l'application ou un navigateur sur les appareils compatibles.",
          ],
        },
        {
          heading: "Choisissez un point sur la carte",
          paragraphs: [
            "Les coordonnées permettent de choisir une porte, un quai ou un portail. La précision dépend des coordonnées saisies et de la carte ; testez le repère avant impression.",
          ],
        },
      ],
      faq: [
        {
          q: "Quelle application de cartes s’ouvre ?",
          a: "Google Maps si elle est installée, sinon la carte s’affiche dans le navigateur.",
        },
        {
          q: "Puis-je déplacer le point plus tard ?",
          a: "Pas avec un code gratuit. Pour un événement qui change de lieu chaque année, utilisez un code permanent et mettez le lien à jour.",
        },
      ],
    },
    "dynamic-qr-code": {
      kind: "website",
      group: "use",
      nav: "QR code dynamique",
      title: "QR code dynamique : modifiable après impression",
      description:
        "QR code dynamique modifiable après impression, avec statistiques. {price} une seule fois, sans abonnement. Il fonctionne même si vous cessez de payer.",
      h1: "Des QR codes dynamiques qui fonctionnent toujours",
      intro: "Changez la destination du code après l’impression et voyez les scans. Payez une seule fois. Essayez d’abord la version statique gratuite, ici même.",
      steps: [
        "Créez et testez un code gratuit ci-dessous pour voir le résultat.",
        "Quand vous êtes prêt à imprimer, rendez-le permanent pour {price}, une seule fois.",
        "Changez la destination dans votre tableau de bord dès que vous en avez besoin.",
      ],
      sections: [
        {
          heading: "Que se passe-t-il lorsque les paiements cessent ?",
          paragraphs: [
            "Avant d'imprimer un code sur abonnement, vérifiez ce qui se passe si les paiements cessent. Si la redirection est désactivée, il faudra peut-être renouveler ou réimprimer.",
            "Nos codes permanents se paient une seule fois. Archiver un code ou mettre fin à une offre ne l’arrête jamais. C’est écrit dans nos conditions, et des tests automatiques dans notre logiciel font respecter cette règle. Seuls un abus, un remboursement intégral ou une contestation du paiement peuvent arrêter un code payé.",
          ],
        },
        {
          heading: "Ce que vous obtenez",
          paragraphs: [
            "Un lien court à nous dans l’image, pour un code simple et facile à scanner. Une destination modifiable à tout moment. Le nombre de scans. Des packs de 10 et 50 pour les agences et les gammes de produits.",
          ],
        },
      ],
      faq: [
        {
          q: "Que se passe-t-il si je n’utilise plus le service ?",
          a: "Votre code continue de rediriger vers le dernier lien que vous avez défini. C’est tout l’intérêt.",
        },
        {
          q: "Y a-t-il des frais mensuels ?",
          a: "Non. Un paiement par code. Des offres facultatives pour les équipes ajoutent des outils, et les codes continuent de fonctionner si une offre prend fin.",
        },
        {
          q: "Puis-je rendre dynamique un code gratuit existant ?",
          a: "Non. Un code gratuit contient le lien lui-même. Un code permanent est une nouvelle image que vous imprimez une fois.",
        },
      ],
    },
    "qr-code-for-restaurant-menu": {
      kind: "website",
      group: "use",
      nav: "Menus de restaurant",
      title: "QR code pour menu de restaurant : sans réimpression",
      description:
        "Créez un QR code pour votre menu : gratuit et statique, ou permanent, pour le faire pointer vers un nouveau menu sans réimprimer les chevalets.",
      h1: "Un QR code pour le menu de votre restaurant",
      intro: "Placez le lien de votre menu sur chaque table. Avec un code permanent, vous ne réimprimez jamais quand le menu change.",
      steps: [
        "Collez le lien de la page ou du PDF de votre menu.",
        "Choisissez le chevalet A5 dans « Format d’impression » et téléchargez le PDF.",
        "Testez depuis une chaise : lumière tamisée, téléphone à bout de bras.",
      ],
      sections: [
        {
          heading: "Les menus changent. Les chevalets ne devraient pas.",
          paragraphs: [
            "Si l'adresse du menu change, un code statique ouvre toujours l'ancienne adresse. Avec un code permanent, vous pouvez modifier la destination sans remplacer le chevalet.",
          ],
        },
        {
          heading: "Conseils d’impression pour les tables",
          paragraphs: [
            "Le code doit mesurer au moins 3 cm de large, être foncé sur fond clair et entouré d’une marge nette. Les cartes plastifiées reflètent la lumière : testez-les sous votre éclairage avant d’en imprimer une série.",
          ],
        },
      ],
      faq: [
        {
          q: "Puis-je mettre un lien vers un menu en PDF ?",
          a: "Oui. Déposez le PDF sur votre site ou chez un hébergeur de fichiers et utilisez son lien. Avec un code permanent, vous remplacez le lien du PDF quand le menu change.",
        },
        {
          q: "Quelle taille pour le code sur une table ?",
          a: "3 à 5 cm suffisent pour scanner depuis une chaise. Sur notre chevalet A5, il mesure 8 cm.",
        },
      ],
    },
    "qr-code-for-business-cards": {
      kind: "contact",
      group: "use",
      nav: "Cartes de visite",
      title: "QR code pour carte de visite : contact en un scan",
      description:
        "Ajoutez un QR code à votre carte de visite pour que l’on enregistre vos coordonnées en un scan. vCard gratuite, PDF prêt à imprimer, sans inscription.",
      h1: "Un QR code pour votre carte de visite",
      intro: "Un téléphone compatible propose d'enregistrer vos coordonnées après le scan, sans les ressaisir.",
      steps: [
        "Remplissez les informations à enregistrer.",
        "Choisissez la carte de visite dans « Format d’impression » et téléchargez le PDF ou le SVG.",
        "Envoyez le SVG à votre imprimeur ou à votre graphiste : il reste net à toutes les tailles.",
      ],
      sections: [
        {
          heading: "Fiche de contact ou lien ?",
          paragraphs: [
            "Un code de contact enregistre vos coordonnées directement et fonctionne hors ligne. Un lien vers un profil en ligne peut en montrer davantage et, avec un code permanent, vous pouvez le mettre à jour une fois les cartes imprimées.",
          ],
        },
        {
          heading: "Taille sur la carte",
          paragraphs: [
            "Notre format carte de visite utilise un code de 3,5 cm. La lisibilité dépend des données, de l'impression et de l'éclairage ; testez un exemplaire à sa taille finale.",
          ],
        },
      ],
      faq: [
        {
          q: "Est-ce que cela fonctionne sur iPhone ?",
          a: "Oui. L’appareil photo de l’iPhone lit les codes de contact et propose d’ajouter le contact.",
        },
      ],
    },
    "qr-code-for-google-reviews": {
      kind: "website",
      group: "use",
      nav: "Avis Google",
      title: "QR code pour les avis Google : ouvrir le formulaire d'avis",
      description:
        "QR code qui ouvre votre formulaire d’avis Google en un scan. Sur les tickets, les tables et le comptoir. Gratuit, sans inscription, PDF prêt à imprimer.",
      h1: "Un QR code pour vos avis Google",
      intro: "Les clients satisfaits scannent et arrivent directement sur le formulaire d’avis. Plus besoin de chercher votre établissement.",
      steps: [
        "Dans votre fiche d’établissement Google, ouvrez l’option pour demander des avis et copiez le lien.",
        "Collez-le ici et scannez l’aperçu pour vérifier que le formulaire d’avis s’ouvre.",
        "Imprimez-le sur les tickets, les chevalets ou pour le comptoir.",
      ],
      sections: [
        {
          heading: "Demandez au bon moment",
          paragraphs: [
            "Le meilleur moment, c’est juste après une bonne expérience : à la caisse, sur le ticket, à table avec l’addition. Un code à cet endroit supprime toutes les étapes entre « je devrais laisser un avis » et le formulaire.",
          ],
        },
        {
          heading: "Jouez franc jeu",
          paragraphs: [
            "Google interdit d’offrir une récompense contre un avis ou de ne solliciter que les clients satisfaits. Demandez à tout le monde, et laissez le code faciliter les choses.",
          ],
        },
      ],
      faq: [
        {
          q: "Où trouver mon lien d’avis ?",
          a: "Dans votre fiche d’établissement Google : choisissez l’option pour demander ou obtenir plus d’avis, puis copiez le lien affiché.",
        },
        {
          q: "Le lien peut-il changer ?",
          a: "Les liens d’avis Google sont généralement stables. Si vous risquez de déménager ou de changer de nom, un code permanent vous permet de le mettre à jour sans réimprimer.",
        },
      ],
    },
    "qr-code-for-packaging": {
      kind: "website",
      group: "use",
      nav: "Emballages et étiquettes",
      title: "QR code pour emballages et étiquettes qui durent",
      description:
        "QR codes pour emballages : modifiez le lien après impression, un seul paiement. Les codes ne sont désactivés qu'en cas d'abus, de remboursement intégral ou de contestation du paiement. Packs de 10 et de 50.",
      h1: "Des QR codes pour emballages et étiquettes",
      intro: "Une boîte peut rester des années en rayon. Le code imprimé dessus doit fonctionner aussi longtemps.",
      steps: [
        "Décidez où le code doit mener : mode d’emploi, recettes, garantie, nouvelle commande.",
        "Créez un code permanent pour pouvoir changer cette page plus tard.",
        "Téléchargez le SVG ou le PDF pour la personne qui conçoit l’emballage.",
      ],
      sections: [
        {
          heading: "Pourquoi un emballage a besoin d’un code permanent",
          paragraphs: [
            "Si une adresse web change, un code statique ouvre toujours l'ancienne adresse. Avec un code permanent, modifiez la destination sans remplacer l'étiquette.",
            "Un code payé continue de fonctionner même si vous cessez de nous payer. Seuls un abus, un remboursement intégral ou une contestation du paiement peuvent l'arrêter, comme l'expliquent nos conditions.",
          ],
        },
        {
          heading: "Qualité d’impression",
          paragraphs: [
            "Utilisez le SVG ou le PDF vectoriel : l’imprimeur obtient des carrés exacts à toutes les tailles. Prévoyez au moins 1,5 cm sur les petites étiquettes et une marge vide de 4 carrés autour du code.",
          ],
        },
      ],
      faq: [
        {
          q: "Nous avons beaucoup de produits. Y a-t-il un tarif de volume ?",
          a: "Oui. Des packs de 10 et 50 codes permanents, avec création en série et import CSV.",
        },
      ],
    },
    "gs1-digital-link-generator": {
      kind: "gs1",
      group: "use",
      nav: "GS1 Digital Link",
      title: "Générateur GS1 Digital Link, gratuit et sans inscription",
      description:
        "QR code GS1 Digital Link gratuit pour votre produit. Saisissez le GTIN et votre site, vérifiez les chiffres, puis téléchargez SVG, PNG ou PDF pour l’emballage.",
      h1: "Générateur gratuit de QR codes GS1 Digital Link",
      intro: "Mettez votre numéro de produit dans un QR code que les téléphones ouvrent comme une page web et que les caisses compatibles lisent comme un code-barres.",
      steps: [
        "Saisissez le numéro inscrit sous le code-barres de votre produit (le GTIN) et votre site web.",
        "Ouvrez le lien pour vérifier que votre site affiche la bonne page.",
        "Téléchargez le SVG ou le PDF pour la personne qui conçoit l’emballage, et testez un exemplaire imprimé.",
      ],
      sections: [
        {
          heading: "Un seul code pour les clients et pour la caisse",
          paragraphs: [
            "Un GS1 Digital Link est une adresse web ordinaire dans laquelle le numéro de produit est inscrit selon une norme. Un téléphone ouvre la page. Une caisse compatible lit le numéro.",
            "GS1 et ses partenaires souhaitent que les magasins du monde entier puissent lire ces codes d’ici fin 2027. Beaucoup de caisses n’en sont pas encore capables. Gardez donc le code-barres habituel sur l’emballage, et renseignez-vous auprès des magasins qui vendent votre produit avant de le retirer.",
          ],
        },
        {
          heading: "Votre domaine, votre lien",
          paragraphs: [
            "Le lien utilise votre propre site, donc le code ne dépend pas de nous. C’est votre site qui décide de ce que la page affiche, et vous pouvez modifier cette page après l’impression. L’adresse elle-même ne peut pas changer : conservez donc le domaine.",
          ],
        },
      ],
      faq: [
        {
          q: "Où obtenir un GTIN ?",
          a: "Auprès de l’organisation GS1 de votre pays. Si votre produit a déjà un code-barres, le GTIN est le numéro inscrit dessous. Nous n’attribuons et ne vendons aucun numéro.",
        },
        {
          q: "Et si je n’ai pas de site web ?",
          a: "Il vous faut un domaine qui ouvre le lien. GS1 en gère un aussi, id.gs1.org. Avant d’imprimer, demandez à l’organisation GS1 de votre pays si votre produit peut s’ouvrir à cette adresse.",
        },
        {
          q: "Vos codes permanents sont-ils des GS1 Digital Link ?",
          a: "Pas aujourd’hui. Un code permanent contient notre lien court, sans le numéro de produit. Les clients peuvent le scanner, mais une caisse ne peut pas y lire le produit.",
        },
        {
          q: "Comment vérifiez-vous le lien ?",
          a: "Nous vérifions le dernier chiffre du numéro et construisons le lien selon la norme GS1. Nos tests font passer les liens dans le validateur open source publié par GS1. Nous ne sommes pas affiliés à GS1.",
        },
      ],
    },
    "qr-code-for-events": {
      kind: "website",
      group: "use",
      nav: "Événements et affiches",
      title: "QR code pour événements, affiches et flyers",
      description:
        "Des QR codes pour affiches, flyers et billets. Vers la billetterie, le programme ou le plan. Gratuits, ou permanents pour resservir l’année suivante.",
      h1: "Des QR codes pour événements et affiches",
      intro: "Reliez l’affiche à la billetterie, au programme ou au plan du lieu, et gardez-la toujours sur la bonne page.",
      steps: [
        "Collez le lien de la billetterie ou de la page de l’événement.",
        "Choisissez l’affiche A4 dans « Format d’impression » et téléchargez le PDF.",
        "Testez à deux mètres, comme les gens verront l’affiche.",
      ],
      sections: [
        {
          heading: "La taille selon la distance",
          paragraphs: [
            "Règle simple : le code doit mesurer environ un dixième de la distance de scan. 10 cm pour 1 mètre, 20 cm pour 2 mètres. Notre affiche A4 utilise 12 cm.",
          ],
        },
        {
          heading: "Événements récurrents",
          paragraphs: [
            "Un code permanent mène aujourd’hui à la page de cette année, puis plus tard à celle de l’année suivante. Banderoles, kakémonos et autocollants continuent de servir.",
          ],
        },
      ],
      faq: [
        {
          q: "Puis-je mettre un lien vers une billetterie ?",
          a: "Oui. Tous les liens https fonctionnent : Eventbrite, Ticketmaster, votre propre site.",
        },
      ],
    },
    "qr-code-for-real-estate": {
      kind: "website",
      group: "use",
      nav: "Panneaux immobiliers",
      title: "QR code pour panneaux et annonces immobilières",
      description:
        "Un QR code sur vos panneaux À vendre et À louer ouvre l’annonce. Le bien est vendu ? Dirigez-le vers le suivant. Un seul paiement, sans abonnement.",
      h1: "Des QR codes pour panneaux immobiliers",
      intro: "Les passants scannent le panneau et voient aussitôt l’annonce, les photos et le prix.",
      steps: [
        "Collez le lien de l’annonce.",
        "Rendez le code permanent pour réutiliser le panneau avec le bien suivant.",
        "Téléchargez le PDF ou le SVG pour le fabricant du panneau.",
      ],
      sections: [
        {
          heading: "Un panneau, plusieurs biens",
          paragraphs: [
            "Les panneaux coûtent cher et se réutilisent. Avec un code permanent, chaque panneau mène à l’annonce du moment, et vous pouvez montrer au vendeur combien de fois il a été scanné.",
          ],
        },
      ],
      faq: [
        {
          q: "Quelle taille pour le code sur un panneau ?",
          a: "Au moins 15 cm pour pouvoir scanner depuis le trottoir. Avec le SVG, le fabricant peut l’agrandir sans flou.",
        },
      ],
    },
    "qr-code-landing-page": {
      "kind": "page",
      "group": "use",
      "nav": "Page pour QR code",
      "title": "QR code avec page dédiée, sans site web",
      "description": "Un QR code qui ouvre votre propre page : image, nom, appel, plan et horaires. Aucun site nécessaire. {price} une seule fois, modifiable à tout moment.",
      "h1": "Un QR code avec sa propre page",
      "intro": "Pas de site web ? Un scan montre qui vous êtes, si vous êtes ouvert et comment vous joindre.",
      "steps": [
        "Choisissez une image et une couleur, ou importez votre photo.",
        "Ajoutez votre nom, un texte court, les boutons de contact et les horaires.",
        "Téléchargez le code, imprimez-le et modifiez la page quand vous voulez."
      ],
      "sections": [
        {
          "heading": "Pensée pour le téléphone en main",
          "paragraphs": [
            "La page montre tout de suite si vous êtes ouvert aujourd’hui. Un geste suffit pour appeler ou ouvrir le plan. Sans publicité, sans cookies, rien à installer."
          ]
        },
        {
          "heading": "Un seul paiement, et la page reste",
          "paragraphs": [
            "La page est comprise avec chaque code permanent à {price}. Aucun abonnement mensuel pour elle. Modifiez-la autant que vous voulez, le code imprimé ne change pas."
          ]
        }
      ],
      "faq": [
        {
          "q": "Ai-je besoin d’un site web ?",
          "a": "Non. Nous hébergeons la page. Si vous avez un site plus tard, vous pourrez y diriger le même code."
        },
        {
          "q": "Peut-on m’écrire depuis la page ?",
          "a": "Les boutons d’appel et d’e-mail sont compris sur chaque page. Le formulaire de contact fait partie des offres Business et Agency."
        }
      ]
    },
    "qr-code-contact-form": {
      "kind": "page",
      "group": "use",
      "nav": "Formulaire de contact",
      "title": "QR code vers un formulaire de contact",
      "description": "Un QR code sur votre camionnette, panneau ou prospectus, et les demandes arrivent par e-mail. Un formulaire court. Avec les offres Business et Agency.",
      "h1": "Un formulaire de contact derrière votre QR code",
      "intro": "On scanne, on écrit ce dont on a besoin, et vous le recevez aussitôt par e-mail.",
      "steps": [
        "Créez un code permanent et choisissez « Une page que nous créons pour vous ».",
        "Avec Business ou Agency, activez le formulaire et choisissez les questions.",
        "Imprimez le code et répondez depuis votre messagerie ou votre compte."
      ],
      "sections": [
        {
          "heading": "Court, exprès",
          "paragraphs": [
            "Nom, téléphone ou e-mail, message et, si vous voulez, date souhaitée. Chaque demande reste aussi dans votre compte : aucune ne se perd dans une boîte pleine."
          ]
        },
        {
          "heading": "Dans votre CRM, si vous en avez un",
          "paragraphs": [
            "Zapier ou Make peuvent transmettre chaque demande à votre CRM. Vous faites la connexion vous-même dans votre compte."
          ]
        }
      ],
      "faq": [
        {
          "q": "Que se passe-t-il si je résilie l’offre ?",
          "a": "Le code ouvre toujours votre page. Seul le formulaire est masqué. Les demandes déjà reçues restent dans votre compte."
        },
        {
          "q": "Qui peut voir les demandes ?",
          "a": "Vous et les membres de votre équipe autorisés à modifier. Elles vous appartiennent, nous les transmettons et les conservons seulement. Nous les supprimons après 24 mois au plus tard."
        }
      ]
    },
    "qr-code-for-appointments": {
      "kind": "page",
      "group": "use",
      "nav": "Rendez-vous",
      "title": "QR code pour rendez-vous et réservations",
      "description": "Un QR code pour la porte, la carte ou le miroir, vers votre page de réservation : Calendly, Booksy, Fresha et autres. Lien modifiable sans réimprimer.",
      "h1": "QR codes pour les rendez-vous",
      "intro": "Vos clients scannent et réservent, même quand vous êtes fermé ou occupé.",
      "steps": [
        "Copiez le lien de votre page de réservation.",
        "Créez un code permanent qui l’ouvre ou, avec Business ou Agency, une page avec un bouton de réservation.",
        "Imprimez-le pour la porte, le comptoir et vos cartes, puis testez-le avec votre téléphone."
      ],
      "sections": [
        {
          "heading": "Changez de service, gardez le panneau",
          "paragraphs": [
            "Un code permanent peut mener à une nouvelle adresse à tout moment. Changez de service de réservation, et chaque code imprimé suit."
          ]
        },
        {
          "heading": "Où le placer",
          "paragraphs": [
            "Sur la porte pour ceux qui passent quand c’est fermé, sur le miroir ou le comptoir pour la prochaine visite, et sur votre carte."
          ]
        }
      ],
      "faq": [
        {
          "q": "Quels services de réservation conviennent ?",
          "a": "Tous ceux qui fournissent un lien https public, par exemple Calendly, Booksy, Fresha ou une page de réservation Google."
        },
        {
          "q": "Je n’ai pas de service de réservation. Que faire ?",
          "a": "Utilisez une page avec un bouton d’appel ou, avec Business et Agency, le formulaire avec date souhaitée. Vous confirmez ensuite l’heure vous-même."
        }
      ]
    },
  },
};

export default fr;
