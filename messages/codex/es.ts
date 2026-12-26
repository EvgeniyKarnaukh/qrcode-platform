const es = {
  promiseTitle: "Su código QR nunca dejará de funcionar. Aunque deje de pagarnos.",
  promiseText:
    "Un código pagado sigue funcionando aunque dejes de pagarnos. Solo el abuso, un reembolso total o una disputa de pago pueden detenerlo, como explican nuestras condiciones.",
  rulesTitle: "Las 10 reglas que nos imponemos",
  rulesLead: "Publicamos nuestras propias reglas. Cada una indica si ya está en vigor y qué queda por hacer.",
  readAll: "Leer las reglas completas",
  seePrices: "Ver precios: un solo pago, desde 29 €",
  status: { live: "En vigor", partly: "En vigor en parte", "with-plans": "Desde el primer día de los planes", building: "En preparación" },
  page: {
    metaTitle: "Las 10 reglas de los códigos QR honestos | Lifetime QR Code",
    metaDescription:
      "Diez reglas públicas con su estado: códigos pagados sin cuotas de renovación, sin pruebas ocultas, exportación de datos y soporte humano.",
    eyebrow: "Nuestro código de conducta, versión 1.0",
    title: "Las 10 reglas de los códigos QR honestos",
    lead: "Publicamos nuestras propias reglas. Cada una indica si ya está en vigor y qué queda por hacer.",
    summary: "Hoy se cumplen por completo {live} de 10 reglas.",
    updated: "Última actualización: {date}.",
    nowLabel: "Ya en vigor",
    nextLabel: "Todavía pendiente",
    whyTitle: "Por qué lo publicamos",
    whyText:
      "Un código impreso puede durar más que una suscripción. Publicamos reglas verificables al respecto. Cuando se cumplan las 10 reglas, las publicaremos como un estándar abierto que cualquier empresa pueda firmar.",
    checkTitle: "Exíjanos que las cumplamos",
    checkText: "Si ve que incumplimos una regla, escríbanos. Una persona lee todos los mensajes.",
    support: "Contactar con soporte",
    export: "Exportar mis datos",
    navPricing: "Precios",
    navGenerator: "Generador gratis",
    navMyCodes: "Mis códigos",
    continuity: {
      title: "Si algún día cerramos: nuestro plan de traspaso",
      lead: "Queremos mantener este servicio durante décadas. Pero una promesa sobre códigos impresos también debe prever el peor caso, así que esto es lo que haremos, en este orden.",
      steps: [
        "Avisamos a todos los clientes por correo y en este sitio al menos 12 meses antes de cerrar. Durante todo ese tiempo, cada código pagado sigue redirigiendo a su último enlace.",
        "Puede descargar todos sus códigos y enlaces en CSV o JSON en cualquier momento, así que siempre tiene un registro completo.",
        "Los enlaces cortos funcionan en su propio dominio, ltqr.net, y en la red de Cloudflare, separados de este sitio web y de su base de datos. Los códigos de enlace siguen redirigiendo aunque este sitio no esté disponible; los códigos que abren una página alojada (un contacto, los datos de una red Wi-Fi, un texto) sí necesitan este sitio.",
        "Traspasamos el dominio de los enlaces cortos y la lista de redirecciones a una empresa u organización que se comprometa por escrito a mantener en funcionamiento todos los códigos pagados, e indicamos su nombre en nuestro aviso.",
        "Si nadie se hace cargo, dejamos cada código de enlace pagado con una redirección fija y prepagada a su último enlace mientras el dominio esté pagado, y convertimos cada página alojada en una página estática servida de la misma forma.",
      ],
      status: "Pendiente: pagar el dominio de los enlaces cortos con 10 años de antelación. Actualizaremos esta página cuando esté hecho.",
    },
  },
  rules: {
    neverOff: {
      title: "Un código impreso nunca se apaga",
      text: "Aunque deje de pagar. Cuando termina un plan, el código sigue abriendo su último enlace.",
      now: "Recogido en nuestras condiciones y probado con cada cambio. Solo el abuso, un reembolso total o una disputa de pago pueden detener un código pagado.",
      next: "",
    },
    noHiddenTrials: {
      title: "Sin periodos de prueba ocultos",
      text: "Ve el precio antes de crear un código. Nada se convierte en un plan de pago sin su consentimiento.",
      now: "Todos los precios se muestran antes de crear un código, y un código permanente se paga una sola vez.",
      next: "",
    },
    renewalReminder: {
      title: "Un aviso antes de cada renovación",
      text: "Un correo antes de cada cobro, también para empresas.",
      now: "Business y Agency ya están a la venta. Unos días antes de cada cobro de renovación, mensual o anual, enviamos un correo de aviso.",
      next: "",
    },
    easyCancel: {
      title: "Cancelar en dos clics",
      text: "Sin llamadas y sin una cadena de ofertas para retenerle.",
      now: "En el menú de la cuenta de «Mis códigos», «Gestionar» junto a su plan abre la página de facturación, donde puede cancelar en dos clics. Sin llamadas ni ofertas de retención, y sus códigos siguen funcionando.",
      next: "",
    },
    yourCodes: {
      title: "Sus códigos son suyos",
      text: "Use su propio dominio y exporte todos los códigos y enlaces en CSV o JSON.",
      now: "Exporta gratis códigos y enlaces en CSV o JSON desde Mis códigos, y pedidos en JSON. Business y Agency pueden usar su dominio; esa dirección depende de mantenerlo conectado, en propiedad y bien configurado. El fin del plan no lo desconecta. La promesa de los códigos pagados se aplica a ltqr.net.",
      next: "",
    },
    outliveUs: {
      title: "Los códigos sobreviven a la empresa",
      text: "Dominios de enlaces cortos pagados con años de antelación y un plan escrito para traspasar las redirecciones si algún día cerramos.",
      now: "Los enlaces cortos funcionan en su propio dominio y su propia red, separados de este sitio web, y nuestro plan de traspaso por escrito está publicado más abajo.",
      next: "Pagar por adelantado 10 años del dominio de los enlaces cortos.",
    },
    phishing: {
      title: "Protección contra el phishing",
      text: "Enlaces comprobados con listas de sitios peligrosos y respuesta a cada denuncia en 24 horas.",
      now: "Cada enlace que abre un código se comprueba con la lista de sitios peligrosos de Google al guardarlo y, después, cada día. Los códigos dinámicos solo abren enlaces https, cada página alojada tiene un enlace para denunciarla y una persona revisa cada denuncia en 24 horas.",
      next: "",
    },
    minimalData: {
      title: "Los mínimos datos sobre los escaneos",
      text: "Solo registramos la hora, el país y el dispositivo de un escaneo. Sin direcciones IP y sin cookies para quienes escanean.",
      now: "De un escaneo solo recibimos la hora, el país y el tipo de navegador. Sin direcciones IP y sin cookies para quienes escanean. Puede desactivar el recuento de escaneos en cualquier código.",
      next: "",
    },
    correctCodes: {
      title: "Códigos técnicamente correctos",
      text: "Creados según la norma ISO/IEC 18004, con una corrección de errores alta y una comprobación del contraste antes de la descarga.",
      now: "Los códigos QR usan una zona de silencio y corrección de errores: M por defecto para códigos gratis, Q para pagados y H con logotipo. El generador avisa del bajo contraste y comprueba los códigos personalizados. Una herramienta gratis crea códigos GS1 Digital Link.",
      next: "",
    },
    humanSupport: {
      title: "Soporte de una persona",
      text: "Una persona real responde en un plazo de 2 días laborables.",
      now: "Escriba a soporte y una persona le responde en un plazo de 2 días laborables.",
      next: "",
    },
  },
};

export default es;
