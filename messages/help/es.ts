const copy = {
  "ask": "¿Cómo podemos ayudarle?",
  "search": "Buscar en la ayuda",
  "searchExample": "Buscar, por ejemplo: imprimir",
  "start": "Empiece aquí",
  "nothing": "No hay resultados. Pruebe con otra palabra o escríbanos.",
  "write": "Escríbanos",
  "writeText": "Una persona responde en un plazo de 2 días laborables",
  "next": "Siga leyendo",
  "results": "Artículos encontrados: {count}",
  title: "Centro de ayuda",
  lead: "Guías prácticas para crear, imprimir y gestionar sus códigos QR.",
  gettingStarted: "Primeros pasos",
  design: "Diseño e impresión",
  organization: "Paquetes y organización",
  account: "Cuenta y seguridad",
  allGuides: "Todas las guías",
  openTool: "Abrir la herramienta",
  moreHelp: "¿Necesita más ayuda?",
  faq: "Preguntas frecuentes",
  support: "Contactar con soporte",
  articles: {
    "make-page": {
      "title": "Crear una página para su código",
      "summary": "Muestre su negocio tras el escaneo, sin tener sitio web.",
      "steps": [
        "Al crear un código permanente, elija «Una página que creamos para usted». Añada el nombre, un texto breve y una imagen, y pague o use un crédito.",
        "Abra el código en Mis códigos y elija Editar. Active lo que necesite, como el botón principal, el contacto y el horario.",
        "Guarde y escanee el código. Puede cambiar la página cuando quiera; el código impreso no cambia."
      ]
    },
    "page-photo": {
      "title": "Usar su propia foto en una página",
      "summary": "Cambie el dibujo por una foto de su local o su trabajo.",
      "steps": [
        "Abra la página en el editor y elija Imagen y color, después Su propia foto.",
        "Elija un JPG, PNG o WebP de hasta 12 MB. Recortamos hacia el centro, así que deje el motivo en el medio.",
        "Use solo fotos que pueda publicar. El lugar y la hora que su teléfono guarda en el archivo se eliminan antes de almacenarlo."
      ]
    },
    "receive-requests": {
      "title": "Recibir solicitudes desde una página",
      "summary": "Active el formulario de contacto. Para Business y Agency.",
      "steps": [
        "En el editor, active Formulario de contacto y elija qué preguntar. El nombre y el teléfono o correo se piden siempre.",
        "Revise la dirección en Enviar solicitudes a. Si es nueva, primero debe confirmarla su destinatario.",
        "Envíese una prueba desde el teléfono. Cada solicitud llega por correo y queda en Solicitudes, donde puede responder, marcarla como resuelta o borrarla."
      ]
    },
    "connect-crm": {
      "title": "Enviar solicitudes a su CRM",
      "summary": "Pase cada solicitud con Zapier o Make. Para Business y Agency.",
      "steps": [
        "Cree un webhook en Make o Zapier y copie su dirección. Zapier requiere un plan de pago; Make tiene uno gratuito.",
        "En su cuenta abra Conexiones, Cualquier otro CRM, pegue la dirección y guarde. En el teléfono, Conexiones está en la página Solicitudes.",
        "Envíe una solicitud de prueba y elija su CRM como siguiente paso en Make o Zapier."
      ]
    },
    "booking-link": {
      "title": "Añadir un botón de reserva",
      "summary": "Abre Calendly, Booksy u otra página de reservas. Para Business y Agency.",
      "steps": [
        "Copie el enlace público de su página de reservas en el servicio que usa.",
        "En el editor, active Botón de reserva, pegue el enlace y elija el texto.",
        "Guarde, escanee el código y pulse el botón. Las reservas se hacen y se guardan en su servicio, no con nosotros."
      ]
    },
    "page-after-plan": {
      "title": "Qué pasa con una página cuando termina un plan",
      "summary": "La página se queda. Solo se ocultan el formulario y la reserva.",
      "steps": [
        "El código impreso sigue abriendo su página, con nombre, texto, botones de contacto y horario. Puede seguir editándolos.",
        "El formulario y el botón de reserva desaparecen y no llegan más solicitudes. No se pierde nada de lo que escribió.",
        "Las solicitudes anteriores siguen en su cuenta. Puede leerlas, descargarlas y borrarlas. Si vuelve a contratar el plan, todo regresa."
      ]
    },
    "create-free": {
      title: "Crear un código QR gratis",
      summary: "Cree un código estático sin cuenta ni pago.",
      steps: [
        "Abra el generador gratis y elija qué debe abrir el código.",
        "Rellene los campos necesarios. La vista previa se actualiza mientras escribe.",
        "Pruebe el código con su teléfono y elija PNG, SVG, PDF o «Imprimir». Un código estático no se puede cambiar después de imprimirlo.",
      ],
    },
    "create-permanent": {
      title: "Crear un código QR permanente",
      summary: "Pague una sola vez por un código que puede cambiar después de imprimirlo.",
      steps: [
        "Abra el formulario del código permanente y elija el tipo de contenido. Para un sitio web, introduzca un enlace HTTPS seguro.",
        "Añada un nombre si quiere y elija un diseño. Lea y acepte los Términos y dé su consentimiento para la entrega inmediata.",
        "Pague de forma segura o use un crédito disponible. Descargue el código e inicie sesión con el correo de la compra para gestionarlo.",
      ],
    },
    "sign-in": {
      title: "Iniciar sesión en su cuenta",
      summary: "Use un enlace de un solo uso por correo en lugar de una contraseña.",
      steps: [
        "Abra la página de inicio de sesión e introduzca el correo con el que compró sus códigos.",
        "Elija «Recibir un enlace de acceso» y abra el correo en este dispositivo. Si no llega, revise la carpeta de correo no deseado.",
        "Abra el enlace una sola vez, antes de una hora. Si ha caducado o ya se ha usado, solicite otro.",
      ],
    },
    "edit-destination": {
      title: "Cambiar el enlace de un código impreso",
      summary: "Cambie el destino sin sustituir el código QR impreso.",
      steps: [
        "Inicie sesión y busque el código permanente de sitio web en «Mis códigos».",
        "Abra el código. Elija Modificar, introduzca la nueva dirección HTTPS y guarde.",
        "Espere alrededor de un minuto y escanee el código impreso para comprobar el nuevo destino.",
      ],
    },
    "edit-content": {
      title: "Cambiar el contenido alojado de un código QR",
      summary: "Actualice un código permanente que abre un contacto, un texto u otro contenido alojado.",
      steps: [
        "Busque en «Mis códigos» el código permanente que abre contenido alojado.",
        "Abra el código. Elija «Cambiar contenido» y actualice los campos de ese tipo.",
        "Guarde y pruebe el código original. La imagen no cambia y quienes lo escanean ven el contenido actualizado.",
      ],
    },
    "style-qr-code": {
      title: "Personalizar el aspecto de un código QR",
      summary: "Ajuste los colores, las formas, el logotipo y el marco sin cambiar el destino.",
      steps: [
        "En el generador, elija un estilo ya preparado o abra «Más ajustes» para ver opciones individuales.",
        "Mantenga el código oscuro sobre un fondo claro. Añada un logotipo o un marco solo si la vista previa sigue siendo legible.",
        "Para un código permanente que ya tiene, ábralo en «Mis códigos», elija «Diseño», haga los ajustes, guarde y descargue la nueva imagen.",
      ],
    },
    "download-qr-code": {
      title: "Descargar la imagen de un código QR",
      summary: "Elija el formato de imagen o documento que necesita.",
      steps: [
        "Rellene el formulario del generador o abra un código comprado en «Mis códigos».",
        "Elija «Descargar PNG» para una imagen o SVG para un gráfico que se puede ampliar.",
        "Para PDF e Imprimir, abra «PDF e impresión» en un código comprado. El PDF solo conserva los colores. Para las formas, el logotipo y el marco, use SVG o Imprimir.",
      ],
    },
    "print-qr-code": {
      title: "Imprimir un código QR",
      summary: "Prepare un código QR para un cartel, una tarjeta de mesa o una hoja de pegatinas.",
      steps: [
        "En el generador gratis, o tras abrir un código y «PDF e impresión» en «Mis códigos», elija el tamaño de impresión (A4, A5, tarjeta de visita o pegatinas) y después PDF o «Imprimir».",
        "Para usar su propio diseño, descargue el SVG o el PNG y colóquelo en él.",
        "Conserve el margen vacío alrededor del código, imprima una prueba a tamaño real y escanéela antes de imprimir la tirada.",
      ],
    },
    "test-qr-code": {
      title: "Probar un código QR",
      summary: "Compruebe que se lee bien con un teléfono real antes de imprimir.",
      steps: [
        "Termine su código y fíjese en la vista previa y en los avisos sobre el contraste o el escaneo.",
        "Escanee la vista previa en la pantalla con la cámara de un teléfono y compruebe el enlace o el contenido.",
        "Imprima una copia a tamaño real y pruébela con una luz normal. Si no se escanea, amplíe el código, elija colores más oscuros o quite los adornos.",
      ],
    },
    "buy-pack": {
      title: "Comprar un paquete de códigos",
      summary: "Añada a su cuenta créditos para códigos permanentes con un solo pago.",
      steps: [
        "Abra la página de paquetes y elija 10 o 50 códigos.",
        "Lea el precio y los Términos, acepte la entrega inmediata y elija el botón de compra.",
        "Complete el pago. Inicie sesión con el correo del pago para ver sus créditos en «Mis códigos». Los créditos no caducan.",
      ],
    },
    "use-credits": {
      title: "Crear un código con un crédito",
      summary: "Use un crédito en lugar de pagar un código nuevo.",
      steps: [
        "Inicie sesión con el correo asociado a los créditos.",
        "En Mis códigos, elija Nuevo código, luego Un código, y rellene los campos.",
        "Elija «Usar 1 crédito» en lugar del botón de pago. Descargue el código y gestiónelo en «Mis códigos».",
      ],
    },
    "bulk-csv": {
      title: "Crear códigos en lote con un CSV",
      summary: "Cree varios códigos permanentes de sitio web con sus créditos.",
      steps: [
        "Inicie sesión y elija Nuevo código, luego Varios códigos a la vez en Mis códigos.",
        "Suba un CSV de hasta 1000 filas con una columna url o link y, si quiere, una columna name, o pegue un enlace por línea. Todos los enlaces deben ser HTTPS.",
        "Revise la lista comprobada, corrija las filas señaladas y cree los códigos con un crédito por fila. Elija Descargar todo para obtener el ZIP con las imágenes SVG y PNG, la tabla de enlaces y un informe PDF.",
      ],
    },
    "find-codes": {
      title: "Encontrar códigos en el panel",
      summary: "Busque y filtre rápidamente sus códigos permanentes, también los archivados.",
      steps: [
        "Inicie sesión y abra Mis códigos. En el móvil, pulse el icono de búsqueda.",
        "Escriba un nombre, un código corto o un destino en el campo de búsqueda. Los resultados se actualizan mientras escribe.",
        "Filtre por carpeta, etiqueta o estado. Elija «Borrar» para volver a ver toda la lista. Despliegue la sección «Archivados» si la necesita.",
      ],
    },
    "organize-codes": {
      title: "Organizar códigos con carpetas y etiquetas",
      summary: "Agrupe sus códigos sin afectar a los enlaces impresos.",
      steps: [
        "Abra Mis códigos, luego el botón redondo de la cuenta y Carpetas y etiquetas.",
        "Elija Nueva carpeta o Nueva etiqueta. Abra una etiqueta para cambiarle el nombre o eliminarla.",
        "Abra el código, su menú de tres puntos y la opción de carpeta y etiquetas. Seleccione como máximo una carpeta y las etiquetas que desee y guarde. Eliminar una etiqueta no elimina los códigos.",
      ],
    },
    "archive-code": {
      title: "Archivar o reactivar un código",
      summary: "Oculte un código de la lista activa sin detenerlo.",
      steps: [
        "Abra el código en Mis códigos y elija Archivar en su menú de tres puntos.",
        "El código sigue redirigiendo. Lo encontrará en la sección «Archivados» o con el filtro de estado «Archivados».",
        "Elija Reactivar en el menú de tres puntos para devolverlo a la lista activa.",
      ],
    },
    "export-data": {
      title: "Exportar sus códigos y sus datos",
      summary: "Guarde su propia copia de los enlaces cortos, los destinos y los pedidos.",
      steps: [
        "Inicie sesión y abra el menú redondo de la cuenta en Mis códigos, luego Descargar todo.",
        "Elija «Códigos, CSV» para una hoja de cálculo o «Códigos y pedidos, JSON» para los códigos y los pedidos.",
        "Elija Todas las imágenes, ZIP para obtener también las imágenes y la tabla de enlaces.",
      ],
    },
    receipts: {
      title: "Obtener un recibo o una factura con IVA",
      summary: "Encuentre e imprima el recibo de una compra.",
      steps: [
        "Si lo necesita, indique su empresa y su número de IVA al pagar.",
        "Inicie sesión con el correo usado al pagar y elija los recibos en el menú redondo de la cuenta.",
        "Abra la compra correspondiente y elija Guardar como PDF. Si el vendedor fue Link, abra la factura de Link.",
      ],
    },
    "scan-statistics": {
      title: "Ver o desactivar las estadísticas de escaneos",
      summary: "Consulte los escaneos de cada día o desactive el recuento de un código.",
      steps: [
        "En Mis códigos, abra un código permanente y elija sus estadísticas de escaneos.",
        "Elija un periodo y consulte los totales por día, país, dispositivo y sistema. Los días están en UTC.",
        "Abra el menú de tres puntos y elija Dejar de contar escaneos; confirme para dejar de contar los nuevos escaneos sin detener el código. Elija Volver a contar escaneos para reanudar el recuento. Gestione los correos semanales en el mismo menú.",
      ],
    },
    "manage-subscription": {
      title: "Gestionar o cancelar una suscripción",
      summary: "Cambie de plan Business o Agency sin perder sus códigos.",
      steps: [
        "Inicie sesión y abra el menú redondo de la cuenta en Mis códigos para encontrar su plan.",
        "Elija su plan en este menú para abrirlo. Allí puede cambiar el plan o la tarjeta, o cancelar y confirmar.",
        "Si cancela, las herramientas del plan siguen disponibles hasta el final del periodo pagado. Sus códigos y los créditos sin usar siguen siendo suyos.",
      ],
    },
    "report-abuse": {
      title: "Denunciar un código QR peligroso",
      summary: "Avísenos si uno de nuestros códigos lleva a contenido peligroso.",
      steps: [
        "Abra «Denunciar un código QR» en el pie de página. Introduzca el enlace corto impreso debajo del código.",
        "Elija un motivo y, si quiere, describa lo ocurrido. Añada su correo si desea una respuesta.",
        "Elija «Enviar denuncia». Una persona revisa las denuncias en 24 horas. Si introdujo sus datos de acceso en el sitio peligroso, cambie la contraseña. Si introdujo datos de una tarjeta, llame a su banco.",
      ],
    },
  },
};
export default copy;
