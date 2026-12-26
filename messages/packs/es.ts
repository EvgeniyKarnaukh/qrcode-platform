const es = {
  packDone: {
    "title": {
      "one": "{count} código es suyo",
      "other": "{count} códigos son suyos"
    },
    "text": "Úselos ahora o más adelante. No caducan nunca.",
    "oneByOne": "Uno a uno"
  },

  meta: {
    title: "Paquetes de códigos QR: 10 por {price10}, 50 por {price50} | {brand}",
    description:
      "Compra códigos QR dinámicos permanentes en packs y créalos uno a uno, desde una lista o CSV. Un pago, sin suscripción ni renovación.",
    doneTitle: "Su paquete de códigos | {brand}",
    bulkTitle: "Crear códigos en lote | {brand}",
  },
  nav: { oneCode: "Un código", myCodes: "Mis códigos", buyPack: "Comprar un paquete" },

  packs: {
    title: "Más códigos, menor precio por código",
    lead: "Un paquete añade créditos a su cuenta. Cada crédito sirve para crear un código QR permanente cuando lo necesite: de uno en uno, desde una lista pegada o desde un archivo CSV. Los créditos no caducan.",
    canceled: "El pago se ha cancelado y no se ha cobrado nada.",
    balance: { one: "Le queda {count} crédito.", other: "Le quedan {count} créditos." },
    makeNow: "Crear códigos ahora",
    save: "Ahorre un {percent} %",
    once: "una sola vez, IVA incluido",
    perCode: "{perCode} por código en lugar de {single}.",
    pack_10: { title: "10 códigos permanentes", fit: "Para mesas, habitaciones, una tienda pequeña o unos cuantos anuncios." },
    pack_50: { title: "50 códigos permanentes", fit: "Para locales, inmobiliarias, productos y eventos." },
    buy: "Comprar {count} códigos",
    opening: "Abriendo el pago seguro…",
    consent: "Quiero crear códigos de inmediato. Acepto que mi derecho de desistimiento de 14 días termine para cada código en cuanto lo cree.",
    accept: "Al pagar, acepta los {terms} y la {refund}.",
    terms: "Términos",
    refund: "política de reembolso",
    errors: {
      "bad-sku": "Elija un paquete.",
      consent: "Marque la casilla para confirmar. Necesitamos su consentimiento para entregar los códigos de inmediato.",
      "checkout-failed": "No hemos podido abrir la página de pago. Inténtelo de nuevo en un minuto.",
    },
    promise: "Un código pagado sigue funcionando aunque dejes de pagarnos. Solo el abuso, un reembolso total o una disputa de pago pueden detenerlo, como explican nuestras condiciones.",
    points: [
      "Cambie el enlace de cualquier código después de imprimirlo, tantas veces como quiera",
      "Cree muchos códigos a la vez y descárguelos en un solo ZIP con archivos SVG listos para imprimir",
      "Sin suscripción, sin renovación y sin fecha de caducidad, ni para los códigos ni para los créditos",
    ],
  },

  done: {
    confirming: "Confirmando su pago…",
    processingTitle: "Pago en proceso",
    processingBody: "Su banco aún está confirmando el pago. Los créditos aparecerán en su cuenta en cuanto se confirme.",
    checkAgain: "Comprobar de nuevo",
    notFoundTitle: "No hemos encontrado este pago",
    notFoundBody: "Si ha pagado, sus créditos están a salvo. Inicie sesión con el correo que utilizó al pagar para verlos.",
    signIn: "Iniciar sesión",
    balance: { one: "Ahora tiene {count} crédito.", other: "Ahora tiene {count} créditos." },
    makeCodes: "Crear mis códigos",
    otherEmail: "Los créditos están en la cuenta {email}. Inicie sesión con ese correo para usarlos. Le enviamos un enlace de un solo uso, sin contraseña.",
    signInAndMake: "Iniciar sesión y crear mis códigos",
  },

  bulk: {
    title: "Crear códigos en lote",
    loading: "Cargando sus créditos…",
    noCredits: "No le quedan créditos. {link} para crear códigos en lote.",
    buyLink: "Compre 10 o 50 códigos",
    form: {
      listLabel: "Enlaces, uno por línea",
      placeholder: "https://yourcafe.com/menu\nMesa 2, https://yourcafe.com/table-2",
      making: "Creando sus códigos…",
      rowProblem: "Línea {line}: «{value}». {problem}",
      rowProblemEmpty: "Línea {line}: {problem}",
      errors: {
        "signed-out": "Su sesión ha caducado. Inicie sesión de nuevo.",
        "file-too-big": "Este archivo es demasiado grande. Suba 1000 filas como máximo.",
        failed: "No hemos podido crear los códigos. No se ha descontado ningún crédito. Inténtelo de nuevo.",
        empty: "Añada al menos un enlace, uno por línea, o suba un archivo CSV.",
        "too-many-rows": "Son más de 1000 códigos. Divida la lista y créelos por partes.",
        "no-link-column": "No hemos encontrado ninguna columna de enlaces. Llámela url o link, o ponga un enlace por línea.",
        "not-enough-credits": "Esta lista necesita {needed} créditos y usted tiene {balance}. Compre un paquete o acorte la lista.",
        "invalid-rows": {
          one: "Hay {count} fila que corregir. Todavía no se ha creado ningún código.",
          other: "Hay {count} filas que corregir. Todavía no se ha creado ningún código.",
        },
      },
      destination: {
        empty: "Introduzca el enlace que debe abrir este código.",
        "too-long": "Este enlace es demasiado largo. Use una dirección más corta.",
        "control-characters": "El enlace contiene caracteres ocultos. Péguelo de nuevo o escríbalo.",
        "not-http": "Use una dirección web que empiece por https://",
        "not-https": "Use una dirección segura que empiece por https://. Los códigos permanentes solo abren sitios cifrados, para proteger a quienes los escanean.",
        credentials: "Quite el nombre y la @ que hay antes de la dirección. Los enlaces así se usan para imitar sitios de confianza.",
        "incomplete-host": "Escriba la dirección completa, por ejemplo https://yourcafe.com",
        invalid: "Esto no parece una dirección web. Pruebe con https://yourcafe.com",
        unsafe: "Google considera peligrosa esta página (phishing o software malicioso), así que un código no puede abrirla.",
      },
    },
  },

  credits: {
    dashboardNote: { one: "Tiene {count} crédito de su paquete.", other: "Tiene {count} créditos de su paquete." },
    makeCodes: "Crear códigos",
    makeMany: "Crear en lote",
    downloadAll: "Descargar todo en ZIP",
    packsLink: "Paquetes de 10 y 50",
    createMore: "¿Necesita más? {link}",
    createMoreLink: "10 códigos por {price10}, 50 por {price50}",
    useCredit: { one: "Usar 1 crédito (queda {count})", other: "Usar 1 crédito (quedan {count})" },
    making: "Creando su código…",
    errors: {
      "signed-out": "Su sesión ha caducado. Inicie sesión de nuevo para usar sus créditos.",
      "no-credits": "No le quedan créditos. Pague este código o compre un paquete.",
      unsafe:
        "Google considera peligrosa esta página (phishing o software malicioso), así que un código no puede abrirla. Si es su sitio, revíselo en Google Search Console y vuelva a intentarlo.",
      failed: "No hemos podido crear el código. No se ha descontado ningún crédito. Inténtelo de nuevo.",
    },
    packPaidTitle: "Su paquete está pagado",
    packPaidBody: "Hay {count} créditos en la cuenta {email}.",
  },
};
export default es;
