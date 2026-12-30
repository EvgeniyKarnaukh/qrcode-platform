const es = {
  breadcrumbHome: "Inicio",
  stepsHeading: "Cómo se hace",
  faqHeading: "Preguntas",
  typesHeading: "Todos los tipos de códigos QR gratis",
  usesHeading: "Códigos QR para su negocio",
  directoryIntro: "Todos los tipos son gratis, sin registro ni marca de agua. Descárguelos en PNG, SVG o PDF listo para imprimir.",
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
        "Crea un código vCard gratis con tus datos de contacto. Un teléfono compatible ofrece guardarlos. Sin registro; PDF para imprimir.",
      h1: "Generador de códigos QR vCard gratis",
      intro: "Un teléfono compatible ofrece guardar tus datos de contacto tras escanear, sin volver a escribirlos.",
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
          heading: "Empieza con un mensaje predefinido",
          paragraphs: [
            "Muchas veces no sabemos qué escribir primero. Un mensaje corto, como una solicitud de reserva o una pregunta sobre un producto, inicia la conversación. Se puede modificar antes de enviarlo.",
          ],
        },
        {
          heading: "Funciona con WhatsApp Business",
          paragraphs: [
            "El código usa el enlace wa.me de WhatsApp para cuentas personales y Business. Pruébalo en un teléfono con WhatsApp.",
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
          a: "Hasta unos 2300 bytes con la corrección M predeterminada (menos con logotipo; un carácter puede ocupar varios bytes). Prueba tu código. Para textos largos, enlaza a una página.",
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
            "Un código de teléfono rellena el número que introdujiste. La persona decide cuándo llamar; prueba el número antes de imprimir.",
          ],
        },
      ],
      faq: [
        {
          q: "¿Llama de inmediato?",
          a: "En un teléfono compatible se abre el marcador con el número; la persona elige si llama.",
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
            "Un código puede rellenar la palabra clave exacta para que la persona no tenga que escribirla.",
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
            "El generador utiliza un enlace web de Google Maps con tus coordenadas, que puede abrirse en la aplicación o el navegador en dispositivos compatibles.",
          ],
        },
        {
          heading: "Elige un punto en el mapa",
          paragraphs: [
            "Las coordenadas permiten elegir una puerta, un muelle o una entrada. La precisión depende de las coordenadas y del mapa; prueba el marcador antes de imprimir.",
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
          heading: "¿Qué ocurre cuando dejas de pagar?",
          paragraphs: [
            "Antes de imprimir un código por suscripción, comprueba qué sucede si dejas de pagar. Si se desactiva la redirección, quizá debas renovar o reimprimir.",
            "Nuestros códigos permanentes se pagan una sola vez. Archivar un código o terminar un plan nunca lo detiene. Está escrito en nuestros Términos, y las pruebas automáticas de nuestro software hacen cumplir esta regla. Solo el abuso, un reembolso total o una disputa de pago pueden detener un código pagado.",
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
            "Si cambia la dirección del menú, un código estático sigue abriendo la antigua. Con un código permanente puedes actualizar el destino sin reemplazar la tarjeta de mesa.",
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
      intro: "Un teléfono compatible ofrece guardar tus datos de contacto tras escanear, sin volver a escribirlos.",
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
            "Nuestro formato de tarjeta de visita utiliza un código de 3,5 cm. La lectura depende de los datos, la impresión y la luz; prueba una muestra a su tamaño final.",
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
      title: "Código QR para reseñas de Google: abre el formulario de reseñas",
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
        "Códigos QR para envases: cambia el enlace después de imprimir, un solo pago. Solo se desactivan por abuso, reembolso total o disputa de pago. Packs de 10 y 50.",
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
            "Si cambia una dirección web, un código estático sigue abriendo la antigua. Con un código permanente puedes actualizar el destino sin reemplazar la etiqueta.",
            "Un código pagado sigue funcionando aunque dejes de pagarnos. Solo el abuso, un reembolso total o una disputa de pago pueden detenerlo, como explican nuestras condiciones.",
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
    "qr-code-landing-page": {
      "kind": "page",
      "group": "use",
      "nav": "Página para código QR",
      "title": "Código QR con página propia, sin sitio web",
      "description": "Un código QR que abre su propia página: imagen, nombre, llamada, mapa y horario. Sin sitio web. {price} una sola vez y editable cuando quiera.",
      "h1": "Un código QR con su propia página",
      "intro": "¿Sin sitio web? Con un escaneo se ve quién es usted, si está abierto y cómo contactarle.",
      "steps": [
        "Elija una imagen y un color, o suba su propia foto.",
        "Añada su nombre, un texto breve, los botones de contacto y el horario.",
        "Descargue el código, imprímalo y cambie la página cuando quiera."
      ],
      "sections": [
        {
          "heading": "Hecha para el teléfono en la mano",
          "paragraphs": [
            "La página muestra al instante si hoy está abierto. Con un toque se llama o se abre el mapa. Sin anuncios, sin cookies y sin instalar nada."
          ]
        },
        {
          "heading": "Un solo pago y la página se queda",
          "paragraphs": [
            "La página está incluida en cada código permanente de {price}. No tiene cuota mensual. Edítela cuantas veces quiera. El código impreso no cambia."
          ]
        }
      ],
      "faq": [
        {
          "q": "¿Necesito un sitio web?",
          "a": "No. Nosotros alojamos la página. Si más adelante tiene un sitio web, puede dirigir el mismo código a él."
        },
        {
          "q": "¿Me pueden escribir desde la página?",
          "a": "Los botones de llamada y correo están en todas las páginas. El formulario de contacto se incluye en los planes Business y Agency."
        }
      ]
    },
    "qr-code-contact-form": {
      "kind": "page",
      "group": "use",
      "nav": "Formulario de contacto",
      "title": "Código QR que abre un formulario de contacto",
      "description": "Ponga un código QR en su furgoneta, cartel o folleto y reciba solicitudes por correo. Un formulario breve. Incluido en los planes Business y Agency.",
      "h1": "Un formulario de contacto tras su código QR",
      "intro": "La gente escanea, escribe lo que necesita y usted lo recibe enseguida por correo.",
      "steps": [
        "Cree un código permanente y elija «Una página que creamos para usted».",
        "Con Business o Agency, active el formulario y elija qué preguntar.",
        "Imprima el código y responda desde su correo o su cuenta."
      ],
      "sections": [
        {
          "heading": "Breve a propósito",
          "paragraphs": [
            "Nombre, teléfono o correo, mensaje y, si quiere, fecha preferida. Cada solicitud queda también en su cuenta, para que ninguna se pierda en un buzón lleno."
          ]
        },
        {
          "heading": "A su CRM, si usa uno",
          "paragraphs": [
            "Zapier o Make pueden pasar cada solicitud a su CRM. Lo conecta usted en su cuenta."
          ]
        }
      ],
      "faq": [
        {
          "q": "¿Qué pasa si cancelo el plan?",
          "a": "El código sigue abriendo su página. Solo se oculta el formulario. Las solicitudes recibidas siguen en su cuenta."
        },
        {
          "q": "¿Quién puede ver las solicitudes?",
          "a": "Usted y las personas de su equipo que pueden editar. Son suyas; nosotros solo las transmitimos y guardamos. Las borramos como máximo a los 24 meses."
        }
      ]
    },
    "qr-code-for-appointments": {
      "kind": "page",
      "group": "use",
      "nav": "Citas",
      "title": "Código QR para citas y reservas",
      "description": "Un código QR para la puerta, la tarjeta o el espejo que lleva a su página de reservas: Calendly, Booksy, Fresha y otras. Cambie el enlace sin reimprimir.",
      "h1": "Códigos QR para citas",
      "intro": "Sus clientes escanean y reservan, también cuando está cerrado u ocupado.",
      "steps": [
        "Copie el enlace de su página de reservas.",
        "Cree un código permanente que la abra o, con Business o Agency, una página con botón de reserva.",
        "Imprímalo para la puerta, el mostrador y sus tarjetas, y pruébelo con el teléfono."
      ],
      "sections": [
        {
          "heading": "Cambie de servicio y conserve el cartel",
          "paragraphs": [
            "Un código permanente puede llevar a otra dirección cuando quiera. Cambie de servicio de reservas y todos los códigos impresos le siguen."
          ]
        },
        {
          "heading": "Dónde funciona bien",
          "paragraphs": [
            "En la puerta para quien llega cuando está cerrado, en el espejo o el mostrador para la próxima visita y en su tarjeta."
          ]
        }
      ],
      "faq": [
        {
          "q": "¿Qué servicios de reserva funcionan?",
          "a": "Cualquiera que le dé un enlace https público, por ejemplo Calendly, Booksy, Fresha o una página de reservas de Google."
        },
        {
          "q": "No tengo servicio de reservas. ¿Qué puedo hacer?",
          "a": "Use una página con botón de llamada o, en Business y Agency, el formulario con fecha preferida. Después usted confirma la hora."
        }
      ]
    },
  },
};

export default es;
