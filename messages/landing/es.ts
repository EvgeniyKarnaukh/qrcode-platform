const es = {
  breadcrumbHome: "Inicio",
  myCodes: "Mis códigos",
  stepsHeading: "Cómo se hace",
  faqHeading: "Preguntas",
  typesHeading: "Todos los tipos de códigos QR gratis",
  usesHeading: "Códigos QR para su negocio",
  directoryIntro: "Todos los tipos son gratis, sin registro ni marca de agua. Descárguelos en PNG, SVG o PDF listo para imprimir.",
  permanent: {
    title: "¿Lo imprime en algo que va a durar?",
    text: "Un código gratis no se puede cambiar después de imprimirlo. Un código permanente sí: cambie el enlace cuando quiera y vea los escaneos. Sigue funcionando aunque deje de pagarnos.",
    cta: "Crear un código permanente, {price} una sola vez",
  },
  pages: {
    "url-qr-code-generator": {
      kind: "website",
      group: "type",
      nav: "Sitio web / URL",
      title: "Crear un código QR para un enlace, gratis y sin registro",
      description:
        "Convierta cualquier enlace en un código QR gratis. Sin registro, sin marca de agua y sin caducidad. Descárguelo en PNG, SVG o PDF listo para imprimir y pruébelo antes de imprimir.",
      h1: "Generador de códigos QR para URL gratis",
      intro: "Pegue un enlace y obtenga un código QR que lo abre. Gratis, sin cuenta, y nunca caduca.",
      steps: [
        "Pegue la dirección web completa, la que empieza por https://",
        "Escanee la vista previa con la cámara de su teléfono para comprobar que se abre la página correcta.",
        "Descargue el PNG para pantallas, el SVG para diseñadores o el PDF para imprimir.",
      ],
      sections: [
        {
          heading: "Estático o permanente: elija antes de imprimir",
          paragraphs: [
            "Un código URL gratis guarda el enlace en la imagen. Funciona sin nosotros, para siempre, pero nunca podrá llevar a otro sitio. Si la página cambia de dirección, el código deja de servir.",
            "Un código permanente contiene un enlace corto nuestro. Puede cambiar adónde lleva cuando quiera y ver cuántas veces se escanea. Nuestros Términos garantizan que sigue funcionando aunque deje de pagar.",
          ],
        },
        {
          heading: "Un enlace más corto da un código mejor",
          paragraphs: [
            "Cada carácter añade cuadraditos. Un enlace largo con parámetros de seguimiento da un código denso, más difícil de escanear de lejos. Quite lo que no necesite antes de imprimir o use un código permanente: su enlace corto mantiene la imagen sencilla, sea cual sea el destino.",
          ],
        },
      ],
      faq: [
        {
          q: "¿Un código QR gratis para una URL caduca?",
          a: "No. El enlace está escrito en la propia imagen. Por nuestra parte no hay nada que pueda caducar ni desactivarse.",
        },
        {
          q: "¿Puedo cambiar el enlace después de imprimirlo?",
          a: "Con un código gratis, no. Si la dirección puede cambiar, elija un código permanente: podrá modificarlo cuando quiera.",
        },
        {
          q: "¿Registran a quienes escanean mi código gratis?",
          a: "No. Un código gratis abre su enlace directamente, sin pasar por nuestros servidores.",
        },
      ],
    },
    "wifi-qr-code-generator": {
      kind: "wifi",
      group: "type",
      nav: "Wi-Fi",
      title: "Código QR para Wi-Fi gratis: conexión con un escaneo",
      description:
        "Cree gratis un código QR para su Wi-Fi: los invitados se conectan sin escribir la contraseña. Para iPhone y Android. Sin registro, PDF para imprimir.",
      h1: "Generador de códigos QR para Wi-Fi gratis",
      intro: "Sus invitados apuntan con la cámara, tocan Conectar y ya están en línea. Se acabó escribir contraseñas largas.",
      steps: [
        "Escriba el nombre de la red exactamente como aparece en su teléfono, con sus mayúsculas.",
        "Elija el tipo de seguridad (la mayoría de los routers usan WPA2 o WPA3) y escriba la contraseña.",
        "Escanee la vista previa para conectarse y después imprima el código para el mostrador, la habitación o la nevera.",
      ],
      sections: [
        {
          heading: "Funciona con iPhone y Android",
          paragraphs: [
            "El código usa el formato Wi-Fi que leen directamente las cámaras de iPhone (iOS 11 y posteriores) y de Android. No hace falta ninguna aplicación.",
            "Su contraseña solo se guarda en la imagen. Nosotros nunca la vemos: el código se crea en su navegador.",
          ],
        },
        {
          heading: "¿Ha cambiado la contraseña?",
          paragraphs: [
            "Un código Wi-Fi contiene la propia contraseña, así que después de cambiarla hay que imprimir uno nuevo. Separe la red de invitados de la que usan sus cajas y cámaras.",
          ],
        },
      ],
      faq: [
        {
          q: "¿Es seguro poner la contraseña del Wi-Fi en un código QR?",
          a: "Quien lo escanee podrá conectarse, igual que si leyera la contraseña en una tarjeta. Para un código expuesto al público, use una red de invitados.",
        },
        {
          q: "¿Por qué mi teléfono no ofrece conectarse?",
          a: "Revise el nombre de la red y el tipo de seguridad. Las mayúsculas cuentan y una contraseña WPA debe tener al menos 8 caracteres.",
        },
        {
          q: "¿Funciona con una red oculta?",
          a: "Sí. Marque «Red oculta» para que los teléfonos la busquen.",
        },
      ],
    },
    "vcard-qr-code-generator": {
      kind: "contact",
      group: "type",
      nav: "Contacto (vCard)",
      title: "Código QR vCard para tarjetas de visita, gratis",
      description:
        "Ponga sus datos de contacto en un código QR vCard gratis. Un escaneo guarda nombre, teléfono, correo y web en los contactos. Sin registro, con PDF.",
      h1: "Generador de códigos QR vCard gratis",
      intro: "Un escaneo guarda su nombre, su número, su correo y su sitio web en los contactos del teléfono.",
      steps: [
        "Rellene los datos que quiere que se guarden. Deje el resto en blanco.",
        "Escanee la vista previa: su teléfono debería ofrecer crear un contacto.",
        "Descargue el PDF de tarjeta de visita o el SVG para su imprenta o su diseñador.",
      ],
      sections: [
        {
          heading: "Menos campos, un escaneo más fácil",
          paragraphs: [
            "Un código vCard crece con cada campo. El nombre, el móvil, el correo y el sitio web caben bien en una tarjeta de visita, a 2 o 3 cm. Añada la empresa solo si ayuda a encontrarle.",
          ],
        },
        {
          heading: "Sus datos se quedan con usted",
          paragraphs: [
            "La ficha se crea en su navegador y se guarda en la imagen. No se nos envía nada, y el código sigue funcionando aunque este sitio desaparezca.",
          ],
        },
      ],
      faq: [
        {
          q: "¿Qué teléfonos leen un código QR vCard?",
          a: "La cámara del iPhone y la de la mayoría de los teléfonos Android lo abren como un contacto nuevo.",
        },
        {
          q: "¿Puedo cambiar mi número más adelante?",
          a: "En una vCard estática, no: tendría que imprimir un código nuevo. Si cambia de puesto a menudo, haga que un código permanente lleve a una página de perfil en línea.",
        },
      ],
    },
    "whatsapp-qr-code-generator": {
      kind: "whatsapp",
      group: "type",
      nav: "WhatsApp",
      title: "Código QR de WhatsApp: abra un chat con un escaneo",
      description:
        "Código QR de WhatsApp gratis que abre un chat con su número y un mensaje preparado. Para tiendas, restaurantes y servicios. Sin registro ni marca de agua.",
      h1: "Generador de códigos QR de WhatsApp gratis",
      intro: "Sus clientes escanean y entran en un chat de WhatsApp con usted, con el mensaje ya escrito.",
      steps: [
        "Escriba su número de WhatsApp con el prefijo del país, por ejemplo +34 612 34 56 78.",
        "Añada un mensaje preparado, por ejemplo: ¡Hola! Quiero reservar una mesa.",
        "Escanéelo para probarlo e imprima el código en la puerta, el tique o la bolsa de reparto.",
      ],
      sections: [
        {
          heading: "Un mensaje preparado trae más respuestas",
          paragraphs: [
            "Muchas veces no sabemos qué escribir primero. Un mensaje corto, como una solicitud de reserva o una pregunta sobre un producto, inicia la conversación. Se puede modificar antes de enviarlo.",
          ],
        },
        {
          heading: "Funciona con WhatsApp Business",
          paragraphs: [
            "El código usa el enlace wa.me de WhatsApp. Funciona con cuentas personales y Business, en cualquier teléfono que tenga WhatsApp.",
          ],
        },
      ],
      faq: [
        {
          q: "¿Por qué dice que el número no está en WhatsApp?",
          a: "Use el número internacional completo, con el prefijo del país y sin el cero inicial del formato local, si lo hay; por ejemplo, +34 612 y no solo 612.",
        },
        {
          q: "¿Puedo cambiar el número más adelante?",
          a: "Un código gratis no se puede cambiar. Si el número puede cambiar, use un código permanente que lleve al enlace wa.me y modifíquelo cuando haga falta.",
        },
      ],
    },
    "text-qr-code-generator": {
      kind: "text",
      group: "type",
      nav: "Texto simple",
      title: "Código QR de texto gratis: funciona sin Internet",
      description:
        "Ponga texto en un código QR gratis: instrucciones, códigos de puerta, números de serie. Se lee sin Internet. Sin registro, en PNG, SVG y PDF.",
      h1: "Generador de códigos QR de texto gratis",
      intro: "Una instrucción breve, un código o una nota que aparece en el teléfono sin Internet.",
      steps: [
        "Escriba o pegue el texto. Cuanto más corto, mejor: con menos de 300 caracteres se escanea con facilidad.",
        "Escanee la vista previa para ver exactamente lo que leerán los demás.",
        "Descargue el código e imprímalo donde haga falta la información.",
      ],
      sections: [
        {
          heading: "Cuándo conviene el texto simple",
          paragraphs: [
            "Use texto donde no hay cobertura (sótanos, barcos, lugares apartados), para números de serie y etiquetas de inventario, o para instrucciones que nunca deben depender de un sitio web.",
          ],
        },
        {
          heading: "Cualquier idioma, cualquier alfabeto",
          paragraphs: [
            "El texto se guarda en UTF-8. Los acentos y los alfabetos cirílico, griego y asiáticos se muestran en los teléfonos actuales tal como los escribió.",
          ],
        },
      ],
      faq: [
        {
          q: "¿Cuánto texto cabe en un código QR?",
          a: "Hasta unos 2300 caracteres latinos, pero a partir de unos cientos el código se vuelve denso. Para algo largo, es mejor enlazar a una página.",
        },
        {
          q: "¿El teléfono necesita Internet?",
          a: "No. El texto está en la imagen y aparece al instante.",
        },
      ],
    },
    "email-qr-code-generator": {
      kind: "email",
      group: "type",
      nav: "Correo electrónico",
      title: "Código QR de correo gratis con asunto y mensaje",
      description:
        "Código QR gratis que abre un correo nuevo con su dirección, el asunto y el mensaje ya escritos. Para opiniones, reservas y atención al cliente. Sin registro.",
      h1: "Generador de códigos QR de correo gratis",
      intro: "Un escaneo abre un correo nuevo a su dirección, con el asunto y el mensaje ya escritos.",
      steps: [
        "Escriba la dirección que debe recibir los correos.",
        "Añada un asunto para poder clasificarlos, por ejemplo Opinión mesa 12.",
        "Escanéelo para comprobar que se abre su aplicación de correo, y después descárguelo e imprímalo.",
      ],
      sections: [
        {
          heading: "El asunto le dice de dónde viene el mensaje",
          paragraphs: [
            "Cree un código por cada lugar, con un asunto distinto: Opinión escaparate, Opinión tique. Así su bandeja de entrada le muestra qué lugar funciona mejor, sin ningún seguimiento.",
          ],
        },
      ],
      faq: [
        {
          q: "¿Qué aplicación de correo se abre?",
          a: "La que el teléfono tenga por defecto: Mail en iPhone y normalmente Gmail en Android.",
        },
        {
          q: "¿El correo se envía solo?",
          a: "No. La persona ve el correo ya escrito y decide si lo envía.",
        },
      ],
    },
    "phone-qr-code-generator": {
      kind: "phone",
      group: "type",
      nav: "Llamada telefónica",
      title: "Código QR para un teléfono: llame con un escaneo",
      description:
        "Código QR gratis que abre la aplicación Teléfono con su número listo para llamar. Para carteles, vehículos, folletos y escaparates. Sin registro ni marca de agua, con PDF.",
      h1: "Generador de códigos QR de teléfono gratis",
      intro: "Un escaneo y el teléfono está listo para llamarle. Sin teclear y sin cifras equivocadas.",
      steps: [
        "Escriba el número con el prefijo del país, para que también funcione a los visitantes de otros países.",
        "Escanee la vista previa: debería abrirse la aplicación Teléfono con su número.",
        "Imprima el código en el vehículo, el cartel o el folleto.",
      ],
      sections: [
        {
          heading: "Ideal donde la gente tiene prisa",
          paragraphs: [
            "Es fácil leer mal un número en una furgoneta o en un cartel de Se alquila. Un código de teléfono siempre es correcto, y la persona sigue decidiendo cuándo pulsar Llamar.",
          ],
        },
      ],
      faq: [
        {
          q: "¿Llama de inmediato?",
          a: "No. El teléfono siempre muestra primero el número y espera a que la persona pulse Llamar.",
        },
        {
          q: "¿Puedo usar un teléfono fijo?",
          a: "Sí. Sirve cualquier número al que se pueda llamar, móvil o fijo.",
        },
      ],
    },
    "sms-qr-code-generator": {
      kind: "sms",
      group: "type",
      nav: "SMS",
      title: "Código QR para SMS gratis: un mensaje con un escaneo",
      description:
        "Código QR para SMS gratis que abre un mensaje con su número y el texto ya escritos. Para altas, votaciones, palabras clave y atención al cliente. No hace falta registrarse.",
      h1: "Generador de códigos QR para SMS gratis",
      intro: "Un escaneo y hay un SMS para usted listo para enviar, con el texto ya escrito.",
      steps: [
        "Escriba el número de teléfono o el número corto que recibe los mensajes.",
        "Añada el mensaje, por ejemplo una palabra clave como ALTA.",
        "Pruebe el código con su teléfono y después imprímalo.",
      ],
      sections: [
        {
          heading: "Palabras clave sin erratas",
          paragraphs: [
            "Una campaña por SMS solo funciona si la gente escribe la palabra clave exacta. Un código la escribe por ellos, así que se pierden menos mensajes.",
          ],
        },
      ],
      faq: [
        {
          q: "¿El mensaje se envía solo?",
          a: "No. Se abre la aplicación de mensajes con todo escrito y la persona pulsa Enviar.",
        },
        {
          q: "¿Le cuesta algo a la persona?",
          a: "Se aplica el precio habitual de un SMS en su tarifa, igual que si escribiera el mensaje.",
        },
      ],
    },
    "location-qr-code-generator": {
      kind: "location",
      group: "type",
      nav: "Ubicación",
      title: "Código QR de ubicación: un punto exacto en el mapa",
      description:
        "Código QR gratis que abre un punto exacto en el mapa a partir de coordenadas. Para entradas, aparcamientos, eventos y repartos. iPhone y Android.",
      h1: "Generador de códigos QR de ubicación gratis",
      intro: "Lleve a la gente al lugar exacto: la entrada correcta, el aparcamiento, el punto de encuentro.",
      steps: [
        "En Google Maps, mantenga pulsado el lugar exacto y copie los dos números que aparecen.",
        "Péguelos en el primer campo. Nosotros los separamos.",
        "Escanee la vista previa para comprobar el punto en el mapa y después imprima.",
      ],
      sections: [
        {
          heading: "Por qué un enlace de mapa y no geo:",
          paragraphs: [
            "Algunos generadores crean un código geo:. La cámara del iPhone no lo abre. Nosotros usamos un enlace normal de Google Maps, que abre un mapa en cualquier teléfono, en la aplicación de mapas o en el navegador.",
          ],
        },
        {
          heading: "Mejor que una dirección postal",
          paragraphs: [
            "Una dirección lleva al centro de un edificio. Las coordenadas llevan a la puerta, al muelle de carga o a la verja que usted elija, con una precisión de unos 10 cm.",
          ],
        },
      ],
      faq: [
        {
          q: "¿Qué aplicación de mapas se abre?",
          a: "Google Maps si está instalada; si no, el mapa se abre en el navegador.",
        },
        {
          q: "¿Puedo mover el punto más adelante?",
          a: "Con un código gratis, no. Para un evento que cambia de lugar cada año, use un código permanente y actualice el enlace.",
        },
      ],
    },
    "dynamic-qr-code": {
      kind: "website",
      group: "use",
      nav: "Código QR dinámico",
      title: "Código QR dinámico: cámbielo después de imprimir, pague una sola vez",
      description:
        "Código QR dinámico que puede cambiar tras imprimirlo, con escaneos. {price} una sola vez, sin suscripción. Sigue funcionando aunque deje de pagar.",
      h1: "Códigos QR dinámicos que nunca dejan de funcionar",
      intro: "Cambie el destino del código después de imprimirlo y vea los escaneos. Pague una sola vez. Pruebe primero la versión estática gratis, aquí mismo.",
      steps: [
        "Cree y pruebe un código gratis aquí abajo para ver el resultado.",
        "Cuando vaya a imprimir, hágalo permanente por {price}, una sola vez.",
        "Cambie el destino en su panel siempre que lo necesite.",
      ],
      sections: [
        {
          heading: "El problema de la mayoría de los códigos QR dinámicos",
          paragraphs: [
            "Muchos servicios venden los códigos dinámicos por suscripción y los desactivan cuando deja de pagar. El código ya está impreso en menús, cajas o carteles, así que hay que seguir pagando o volver a imprimir.",
            "Nuestros códigos permanentes se pagan una sola vez. Archivar un código o terminar un plan nunca lo detiene. Está escrito en nuestros Términos, y las pruebas automáticas de nuestro software hacen cumplir esta regla.",
          ],
        },
        {
          heading: "Lo que obtiene",
          paragraphs: [
            "Un enlace corto nuestro en la imagen, para un código sencillo y fácil de escanear. Un destino que puede cambiar cuando quiera. El recuento de escaneos. Paquetes de 10 y 50 para agencias y líneas de productos.",
          ],
        },
      ],
      faq: [
        {
          q: "¿Qué ocurre si dejo de usar el servicio?",
          a: "Su código sigue redirigiendo al último enlace que haya indicado. De eso se trata.",
        },
        {
          q: "¿Hay una cuota mensual?",
          a: "No. Un solo pago por código. Los planes opcionales para equipos añaden herramientas, y los códigos siguen funcionando si el plan termina.",
        },
        {
          q: "¿Puedo convertir en dinámico un código gratis que ya tengo?",
          a: "No. Un código gratis contiene el propio enlace. Un código permanente es una imagen nueva que se imprime una vez.",
        },
      ],
    },
    "qr-code-for-restaurant-menu": {
      kind: "website",
      group: "use",
      nav: "Menús de restaurante",
      title: "Código QR para el menú: actualice sin reimprimir",
      description:
        "Cree un código QR para su menú: gratis y estático, o permanente, para que lleve a un menú nuevo cuando quiera sin volver a imprimir las tarjetas de mesa.",
      h1: "Un código QR para el menú de su restaurante",
      intro: "Ponga el enlace a su menú en cada mesa. Con un código permanente no tiene que reimprimir nada cuando cambia el menú.",
      steps: [
        "Pegue el enlace a la página o al PDF de su menú.",
        "Elija la tarjeta de mesa A5 en «Tamaño de impresión» y descargue el PDF.",
        "Pruébelo desde una silla: con poca luz y el teléfono a la distancia del brazo.",
      ],
      sections: [
        {
          heading: "Los menús cambian. Las tarjetas de mesa no deberían.",
          paragraphs: [
            "Los platos de temporada, los precios nuevos y los enlaces PDF nuevos dejan inservibles los códigos gratis. Con un código permanente, la misma tarjeta impresa lleva al menú nuevo en segundos.",
          ],
        },
        {
          heading: "Consejos de impresión para las mesas",
          paragraphs: [
            "El código debe medir al menos 3 cm de ancho, ser oscuro sobre fondo claro y tener un margen limpio alrededor. Las tarjetas plastificadas reflejan la luz: pruébelas con su iluminación antes de imprimir una tirada.",
          ],
        },
      ],
      faq: [
        {
          q: "¿Puedo enlazar a un menú en PDF?",
          a: "Sí. Suba el PDF a su sitio web o a un servicio de archivos y use su enlace. Con un código permanente, cambia el enlace del PDF cuando cambia el menú.",
        },
        {
          q: "¿Qué tamaño debe tener el código en una mesa?",
          a: "Entre 3 y 5 cm es suficiente para escanearlo desde una silla. En nuestra tarjeta de mesa A5 mide 8 cm.",
        },
      ],
    },
    "qr-code-for-business-cards": {
      kind: "contact",
      group: "use",
      nav: "Tarjetas de visita",
      title: "Código QR para tarjetas de visita: guarde su contacto",
      description:
        "Añada un código QR a su tarjeta de visita para que guarden sus datos con un escaneo. vCard gratis, PDF listo para imprimir y sin registro.",
      h1: "Un código QR para su tarjeta de visita",
      intro: "Escanean la tarjeta y sus datos llegan a los contactos. Sin copiar nada y sin erratas.",
      steps: [
        "Rellene los datos que quiere que se guarden.",
        "Elija la tarjeta de visita en «Tamaño de impresión» y descargue el PDF o el SVG.",
        "Envíe el SVG a su imprenta o a su diseñador: se mantiene nítido a cualquier tamaño.",
      ],
      sections: [
        {
          heading: "¿Contacto o enlace?",
          paragraphs: [
            "Un código de contacto guarda sus datos directamente y funciona sin conexión. Un enlace a un perfil en línea puede mostrar más y, con un código permanente, puede actualizarlo cuando las tarjetas ya están impresas.",
          ],
        },
        {
          heading: "Tamaño en la tarjeta",
          paragraphs: [
            "2 cm es el mínimo práctico para un código de contacto con cuatro campos. Nuestra plantilla de tarjeta de visita usa 3,5 cm para que se escanee rápido con cualquier luz.",
          ],
        },
      ],
      faq: [
        {
          q: "¿Funciona en iPhone?",
          a: "Sí. La cámara del iPhone lee los códigos de contacto y ofrece añadir el contacto.",
        },
      ],
    },
    "qr-code-for-google-reviews": {
      kind: "website",
      group: "use",
      nav: "Reseñas de Google",
      title: "Código QR para reseñas de Google: consiga más reseñas",
      description:
        "Cree un código QR que abre su formulario de reseñas de Google con un escaneo. Para tiques, mesas y mostrador. Gratis, sin registro, con PDF para imprimir.",
      h1: "Un código QR para sus reseñas de Google",
      intro: "Los clientes satisfechos escanean y llegan directamente al formulario de reseñas. Sin buscar su negocio.",
      steps: [
        "En su perfil de empresa de Google, abra la opción para pedir reseñas y copie el enlace.",
        "Péguelo aquí y escanee la vista previa para comprobar que se abre el formulario de reseñas.",
        "Imprímalo en tiques, tarjetas de mesa o el mostrador.",
      ],
      sections: [
        {
          heading: "Pídala en el momento adecuado",
          paragraphs: [
            "El mejor momento es justo después de una buena experiencia: en la caja, en el tique, en la mesa con la cuenta. Un código en ese punto elimina todos los pasos entre «debería dejar una reseña» y el formulario.",
          ],
        },
        {
          heading: "Juegue limpio",
          paragraphs: [
            "Google no permite ofrecer recompensas a cambio de reseñas ni pedirlas solo a los clientes satisfechos. Pídaselo a todos y deje que el código lo haga fácil.",
          ],
        },
      ],
      faq: [
        {
          q: "¿Dónde encuentro mi enlace para reseñas?",
          a: "En su perfil de empresa de Google: elija la opción para pedir o conseguir más reseñas y copie el enlace que aparece.",
        },
        {
          q: "¿El enlace puede cambiar?",
          a: "Los enlaces para reseñas de Google suelen ser estables. Si puede que se traslade o cambie de nombre, un código permanente le permite actualizarlo sin volver a imprimir.",
        },
      ],
    },
    "qr-code-for-packaging": {
      kind: "website",
      group: "use",
      nav: "Envases y etiquetas",
      title: "Código QR para envases y etiquetas que duran",
      description:
        "Códigos QR para envases que funcionan tanto tiempo como el producto. Cambie el enlace cuando quiera con un solo pago. Paquetes de 10 y 50.",
      h1: "Códigos QR para envases y etiquetas",
      intro: "Una caja puede pasar años en la estantería. El código impreso en ella tiene que funcionar el mismo tiempo.",
      steps: [
        "Decida adónde debe llevar el código: manual, recetas, garantía, nuevo pedido.",
        "Cree un código permanente para poder cambiar esa página más adelante.",
        "Descargue el SVG o el PDF para quien diseñe el envase.",
      ],
      sections: [
        {
          heading: "Por qué un envase necesita un código permanente",
          paragraphs: [
            "Los sitios web se rediseñan y las páginas cambian de dirección. Entonces un código gratis lleva a una página de error en todas las cajas que siguen en las tiendas y en las casas. Un código permanente puede llevar a la página nueva en segundos.",
            "Nunca desactivamos un código pagado, aunque deje de pagarnos. Esa promesa está en nuestros Términos.",
          ],
        },
        {
          heading: "Calidad de impresión",
          paragraphs: [
            "Use el SVG o el PDF vectorial: la imprenta obtiene cuadrados exactos a cualquier tamaño. Reserve al menos 1,5 cm en las etiquetas pequeñas y un margen vacío de 4 cuadrados alrededor del código.",
          ],
        },
      ],
      faq: [
        {
          q: "Tenemos muchos productos. ¿Hay precio por volumen?",
          a: "Sí. Hay paquetes de 10 y 50 códigos permanentes, con creación en lote e importación desde CSV.",
        },
      ],
    },
    "gs1-digital-link-generator": {
      kind: "gs1",
      group: "use",
      nav: "GS1 Digital Link",
      title: "Generador de GS1 Digital Link, gratis y sin registro",
      description:
        "Cree gratis un código QR con GS1 Digital Link para su producto. Escriba el GTIN y su sitio web, compruebe los dígitos y descargue SVG, PNG o PDF para el envase.",
      h1: "Generador gratis de códigos QR GS1 Digital Link",
      intro: "Ponga su número de producto en un código QR que los teléfonos abren como una página web y que las cajas preparadas leen como un código de barras.",
      steps: [
        "Escriba el número que hay debajo del código de barras de su producto (el GTIN) y su sitio web.",
        "Abra el enlace para comprobar que su sitio web muestra la página correcta.",
        "Descargue el SVG o el PDF para quien diseñe el envase y pruebe una muestra impresa.",
      ],
      sections: [
        {
          heading: "Un solo código para los clientes y para la caja",
          paragraphs: [
            "Un GS1 Digital Link es una dirección web normal que lleva dentro el número de producto escrito de forma estándar. Un teléfono abre la página. Una caja preparada para ello lee el número.",
            "GS1 y sus socios quieren que las tiendas de todo el mundo puedan leer estos códigos antes de que termine 2027. Muchas cajas todavía no pueden, así que mantenga el código de barras habitual en el envase y pregunte a las tiendas donde vende antes de quitarlo.",
          ],
        },
        {
          heading: "Su dominio, su enlace",
          paragraphs: [
            "El enlace usa su propio sitio web, así que el código no depende de nosotros. Su sitio decide qué muestra la página, y puede cambiar esa página después de imprimir. La dirección en sí no se puede cambiar, por lo que debe conservar el dominio.",
          ],
        },
      ],
      faq: [
        {
          q: "¿Dónde consigo un GTIN?",
          a: "En la organización GS1 de su país. Si su producto ya tiene un código de barras, el GTIN es el número que aparece debajo. Nosotros no asignamos ni vendemos números.",
        },
        {
          q: "¿Y si no tengo sitio web?",
          a: "Necesita un dominio que abra el enlace. GS1 también tiene uno, id.gs1.org. Antes de imprimir, pregunte a la organización GS1 de su país si su producto se puede abrir allí.",
        },
        {
          q: "¿Un código permanente de ustedes es un GS1 Digital Link?",
          a: "Hoy por hoy, no. Un código permanente contiene nuestro enlace corto, sin el número de producto. Los clientes pueden escanearlo, pero una caja no puede leer en él de qué producto se trata.",
        },
        {
          q: "¿Cómo comprueban el enlace?",
          a: "Comprobamos el último dígito del número y creamos el enlace según el estándar de GS1. En nuestras pruebas, los enlaces pasan por el validador de código abierto publicado por GS1. No tenemos ninguna vinculación con GS1.",
        },
      ],
    },
    "qr-code-for-events": {
      kind: "website",
      group: "use",
      nav: "Eventos y carteles",
      title: "Código QR para eventos, carteles y folletos",
      description:
        "Códigos QR para carteles, folletos y entradas. Con enlace a entradas, programa o mapa. Gratis, o permanentes para reutilizarlos el año que viene.",
      h1: "Códigos QR para eventos y carteles",
      intro: "Lleve del cartel a las entradas, al programa o al mapa del recinto, y manténgalo siempre en la página correcta.",
      steps: [
        "Pegue el enlace a las entradas o a la página del evento.",
        "Elija el cartel A4 en «Tamaño de impresión» y descargue el PDF.",
        "Pruébelo a dos metros, que es como la gente verá el cartel.",
      ],
      sections: [
        {
          heading: "El tamaño según la distancia",
          paragraphs: [
            "Una regla sencilla: el código debe medir más o menos una décima parte de la distancia de escaneo. 10 cm para 1 metro, 20 cm para 2 metros. Nuestro cartel A4 usa 12 cm.",
          ],
        },
        {
          heading: "Eventos que se repiten",
          paragraphs: [
            "Un código permanente lleva hoy a la página de este año y después a la del año siguiente. Las pancartas, los expositores enrollables y las pegatinas siguen sirviendo.",
          ],
        },
      ],
      faq: [
        {
          q: "¿Puedo enlazar a una página de venta de entradas?",
          a: "Sí. Sirve cualquier enlace https: Eventbrite, Ticketmaster o su propio sitio web.",
        },
      ],
    },
    "qr-code-for-real-estate": {
      kind: "website",
      group: "use",
      nav: "Carteles inmobiliarios",
      title: "Código QR para carteles y anuncios inmobiliarios",
      description:
        "Un código QR en los carteles de Se vende y Se alquila abre el anuncio. ¿Vendido? Diríjalo al siguiente inmueble. Un solo pago, sin suscripción.",
      h1: "Códigos QR para carteles inmobiliarios",
      intro: "Quienes pasan por delante escanean el cartel y ven al momento el anuncio, las fotos y el precio.",
      steps: [
        "Pegue el enlace al anuncio.",
        "Haga el código permanente para reutilizar el cartel con el siguiente inmueble.",
        "Descargue el PDF o el SVG para quien fabrique el cartel.",
      ],
      sections: [
        {
          heading: "Un cartel, muchos inmuebles",
          paragraphs: [
            "Los carteles son caros y se reutilizan. Con un código permanente, cada cartel lleva al anuncio actual, y puede enseñar al vendedor cuántas veces se ha escaneado.",
          ],
        },
      ],
      faq: [
        {
          q: "¿Qué tamaño debe tener el código en un cartel?",
          a: "Al menos 15 cm para que se pueda escanear desde la acera. Con el SVG, el fabricante puede ampliarlo sin que se vea borroso.",
        },
      ],
    },
  },
};

export default es;
