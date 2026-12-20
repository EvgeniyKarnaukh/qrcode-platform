const es = {
  "meta": {
    "title": "QR paquetes de código: 10 por {price10}, 50 por {price50} | {brand}",
    "description": "Compre códigos dinámicos permanentes QR en paquetes y conviértalos uno por uno, de una lista o de un archivo CSV. Un pago, sin suscripción, los códigos nunca dejan de funcionar.",
    "doneTitle": "Su paquete de códigos | {brand}",
    "bulkTitle": "Hacer muchos códigos | {brand}"
  },
  "nav": {
    "oneCode": "Un código",
    "myCodes": "Mis códigos",
    "buyPack": "Comprar un paquete"
  },
  "packs": {
    "title": "Más códigos, precio más bajo por código",
    "lead": "Un paquete añade créditos a tu cuenta. Cada crédito hace un código permanente QR, siempre que lo necesite: uno por uno, de una lista pegada o de un archivo CSV. Los créditos no caducan.",
    "canceled": "El pago fue cancelado, no se cobró nada.",
    "balance": {
      "one": "Le queda el crédito {count}.",
      "other": "Le quedan créditos {count}."
    },
    "makeNow": "Haga códigos ahora",
    "save": "Ahorre {percent}%",
    "once": "Una vez, VAT incluido",
    "perCode": "{perCode} por código en lugar de {single}.",
    "pack_10": {
      "title": "10 códigos permanentes",
      "fit": "Mesas, habitaciones, una pequeña tienda o algunos anuncios."
    },
    "pack_50": {
      "title": "50 códigos permanentes",
      "fit": "Lugares, agentes inmobiliarios, productos, eventos."
    },
    "buy": "Comprar códigos {count}",
    "opening": "Apertura de pago seguro...",
    "consent": "Acepto el {terms} y el {refund}. Cada código se entrega en el momento en que lo hago, y el derecho de desistimiento de 14 días para ese código termina entonces.",
    "terms": "Términos",
    "refund": "Política de reembolso",
    "errors": {
      "bad-sku": "Elige un pack.",
      "consent": "Por favor, marque la casilla para confirmar. Necesitamos su acuerdo para entregar los códigos de inmediato.",
      "checkout-failed": "No se puede abrir la página de pago. Por favor, inténtalo de nuevo en un minuto."
    },
    "promise": "Cada código de un paquete nunca deja de funcionar. Incluso si dejas de pagarnos.",
    "points": [
      "Cambiar el enlace de cualquier código después de la impresión, tantas veces como desee",
      "Haga muchos códigos a la vez y descárguelos como uno ZIP de archivos listos para impresión SVG",
      "Sin suscripción, sin renovación, sin fecha de caducidad, para los códigos o los créditos"
    ]
  },
  "done": {
    "confirming": "Confirmando su pago...",
    "processingTitle": "El pago es el procesamiento",
    "processingBody": "Su banco sigue confirmando el pago. Los créditos aparecen en su cuenta tan pronto como se borra.",
    "checkAgain": "Verifique de nuevo",
    "notFoundTitle": "No pudimos encontrar este pago",
    "notFoundBody": "Si pagas, tus créditos son seguros. Inicia sesión con el correo electrónico que pagaste para verlos.",
    "signIn": "Inicia sesión",
    "paid": "Pagado. ¡Gracias!",
    "title": "{count} créditos de código añadidos",
    "body": "Cada crédito hace un código permanente QR. Pegue una lista de enlaces o cargue un archivo CSV para hacerlos todos a la vez, o haga que los haga uno por uno cuando los necesite. Los créditos no caducan.",
    "balance": {
      "one": "Ahora tienes {count} crédito.",
      "other": "Ahora tienes créditos {count}."
    },
    "makeCodes": "Haz mis códigos",
    "otherEmail": "Los créditos están en {email}. Inicia sesión con ese correo electrónico para usarlos. Enviamos un enlace único, no se necesita contraseña.",
    "signInAndMake": "Inicia sesión y haz mis códigos"
  },
  "bulk": {
    "title": "Hacer muchos códigos",
    "loading": "Cargando tus créditos...",
    "readyTitle": {
      "one": "{count} el código permanente está listo",
      "other": "{count} los códigos permanentes están listos"
    },
    "readyTitleUnknown": "Tus códigos están listos",
    "readyBody": "Descargue como uno ZIP: un SVG listo para imprimir para cada código y una hoja de cálculo que dice qué archivo abre qué enlace. Puede cambiar cualquier enlace más adelante en Mis códigos.",
    "downloadZip": "Descargar ZIP",
    "goToCodes": "Ir a mis códigos",
    "balance": {
      "one": "Usted tiene {count} crédito: suficiente para el código {count}.",
      "other": "Usted tiene créditos {count}: suficiente para los códigos {count}."
    },
    "noCredits": "No te quedan créditos. {link} para hacer códigos a granel.",
    "buyLink": "Comprar 10 o 50 códigos",
    "form": {
      "listLabel": "Enlaces, uno por línea",
      "placeholder": "https://yourcafe.com/menu\nTabla 2, https://yourcafe.com/table-2",
      "listHelp": "Agregue un nombre antes del enlace con una coma o una pestaña, o pegue dos columnas de una hoja de cálculo.",
      "lines": {
        "one": "{count} línea.",
        "other": "{count} Líneas."
      },
      "fileLabel": "O subir un archivo CSV",
      "fileHelp": "Una columna llamada url o enlace, y una columna de nombre opcional. Excel y Google Hojas de trabajo de exportación. Hasta 500 filas.",
      "fileChosen": "{file} se utiliza en lugar de la lista anterior.",
      "submit": "Hacer códigos",
      "making": "Hacer tus códigos...",
      "note": "Un crédito por código. Si alguna fila tiene un problema, no se hace nada y no se toma crédito.",
      "rowProblem": "Línea {line}: “{value}”. {problem}",
      "rowProblemEmpty": "Línea {line}: {problem}",
      "errors": {
        "signed-out": "Tu sesión terminó. Inicia sesión de nuevo.",
        "file-too-big": "Este archivo es demasiado grande. Sube como máximo 500 filas.",
        "failed": "No pudimos hacer los códigos. No se tomaron créditos. Por favor, inténtalo de nuevo.",
        "empty": "Agregue al menos un enlace, uno por línea o cargue un archivo CSV.",
        "too-many-rows": "Eso es más de 500 códigos. Divida la lista y consúltelas en partes.",
        "no-link-column": "No hemos encontrado una columna de enlace. Nombrarlo url o enlace, o poner un enlace por línea.",
        "not-enough-credits": "Esta lista necesita créditos {needed} y tienes {balance}. Compra un paquete o acorta la lista.",
        "invalid-rows": {
          "one": "{count} fila necesita una solución. Todavía no se ha hecho ningún código.",
          "other": "{count} Las filas necesitan una solución. Todavía no se ha hecho ningún código."
        }
      },
      "destination": {
        "empty": "Ingrese el enlace que este código debería abrir.",
        "too-long": "Este enlace es demasiado largo. Utilice una dirección más corta.",
        "control-characters": "El enlace tiene personajes ocultos. Pégalo de nuevo o escríbelo.",
        "not-http": "Utilice una dirección web que comience con https://",
        "not-https": "Utilice una dirección segura que comience con https://. Códigos permanentes abiertos solo sitios cifrados, para mantener a las personas que los escanean a salvo.",
        "credentials": "Quite el nombre y @ antes de la dirección. Enlaces como este se utilizan para falsificar sitios de confianza.",
        "incomplete-host": "Agregue la dirección completa, como https://yourcafe.com",
        "invalid": "Esto no parece una dirección web. Prueba https://yourcafe.com",
        "unsafe": "Google enumera esta página como peligrosa (phishing o malware), por lo que un código no puede abrirla."
      }
    }
  },
  "credits": {
    "dashboardNote": {
      "one": "Usted tiene {count} crédito de código de su paquete.",
      "other": "Tiene {count} créditos de código de su paquete."
    },
    "makeCodes": "Hacer códigos",
    "makeMany": "Haz muchos",
    "downloadAll": "Descargar todo como ZIP",
    "packsLink": "Packs de 10 y 50",
    "createMore": "¿Necesitas más? {link}",
    "createMoreLink": "10 códigos para {price10}, 50 para {price50}",
    "useCredit": {
      "one": "Utilice 1 crédito ({count} izquierda)",
      "other": "Utilice 1 crédito ({count} izquierda)"
    },
    "making": "Hacer tu código...",
    "errors": {
      "signed-out": "Tu sesión terminó. Inicia sesión de nuevo para usar tus créditos.",
      "no-credits": "No te quedan créditos. Pague por este código o compre un paquete.",
      "unsafe": "Google enumera esta página como peligrosa (phishing o malware), por lo que un código no puede abrirla. Si es su sitio, compruébelo Google Search Console, luego inténtelo de nuevo.",
      "failed": "No pudimos hacer el código. No se tomó crédito. Por favor, inténtalo de nuevo."
    },
    "packPaidTitle": "Tu mochila es pagada",
    "packPaidBody": "{count} los créditos de código están en {email}."
  }
};
export default es;
