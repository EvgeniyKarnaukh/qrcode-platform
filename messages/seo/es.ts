// Metadata only; route keys are kept in sync with app/[lang]/ pages.
const es = {
  "/faq": {
    "title": "Preguntas frecuentes | Lifetime QR Code",
    "description": "Respuestas claras sobre códigos QR gratuitos y permanentes, precios, privacidad y uso después de imprimir."
  },
  "/help": {
    "title": "Centro de ayuda | Lifetime QR Code",
    "description": "Encuentre guías prácticas para crear, imprimir y gestionar sus códigos QR."
  },
  "/help/create-free": {
    "title": "Crear un código QR gratuito",
    "description": "Cree un código estático sin cuenta ni pago."
  },
  "/help/create-permanent": {
    "title": "Crear un código QR permanente",
    "description": "Pague una sola vez por un código editable después de imprimir."
  },
  "/help/sign-in": {
    "title": "Iniciar sesión en su cuenta",
    "description": "Use un enlace de un solo uso por correo, sin contraseña."
  },
  "/help/edit-destination": {
    "title": "Cambiar el enlace de un código impreso",
    "description": "Actualice el destino sin reemplazar el código QR impreso."
  },
  "/help/edit-content": {
    "title": "Cambiar el contenido de un código alojado",
    "description": "Actualice los datos de un código permanente de contacto, texto u otro contenido alojado."
  },
  "/help/style-qr-code": {
    "title": "Personalizar un código QR",
    "description": "Ajuste colores, formas, logotipos y marcos sin cambiar el destino."
  },
  "/help/download-qr-code": {
    "title": "Descargar imágenes de un código QR",
    "description": "Elija el formato de imagen o documento adecuado para su uso."
  },
  "/help/print-qr-code": {
    "title": "Imprimir un código QR",
    "description": "Prepare un código para un cartel, una tarjeta de mesa o pegatinas."
  },
  "/help/test-qr-code": {
    "title": "Probar un código QR",
    "description": "Compruebe la legibilidad con un teléfono real antes de imprimir."
  },
  "/help/buy-pack": {
    "title": "Comprar un paquete de códigos",
    "description": "Añada créditos para códigos permanentes a su cuenta en un solo pago."
  },
  "/help/use-credits": {
    "title": "Crear un código con créditos",
    "description": "Gaste un crédito en vez de pagar otro código."
  },
  "/help/bulk-csv": {
    "title": "Crear códigos en lote desde CSV",
    "description": "Cree varios códigos permanentes de sitios web con sus créditos."
  },
  "/help/find-codes": {
    "title": "Encontrar un código en el panel",
    "description": "Busque y filtre rápidamente sus códigos permanentes, incluidos los archivados."
  },
  "/help/organize-codes": {
    "title": "Organizar códigos con carpetas y etiquetas",
    "description": "Agrupe sus códigos sin afectar a los enlaces impresos."
  },
  "/help/archive-code": {
    "title": "Archivar o restaurar un código",
    "description": "Oculte un código de la lista activa sin detenerlo."
  },
  "/help/export-data": {
    "title": "Exportar sus códigos y datos",
    "description": "Guarde una copia propia de los enlaces cortos, destinos y pedidos."
  },
  "/help/receipts": {
    "title": "Obtener un recibo o factura con IVA",
    "description": "Encuentre e imprima el recibo de una compra."
  },
  "/help/scan-statistics": {
    "title": "Consultar o desactivar las estadísticas de escaneo",
    "description": "Vea los recuentos diarios o desactive el recuento en un código."
  },
  "/help/manage-subscription": {
    "title": "Gestionar o cancelar una suscripción",
    "description": "Cambie su plan Business o Agency sin perder sus códigos."
  },
  "/help/report-abuse": {
    "title": "Cómo denunciar un código QR peligroso",
    "description": "Envíenos un aviso si uno de nuestros códigos lleva a contenido dañino."
  },
  "/": {
    "title": "Generador de códigos QR gratis | Lifetime QR Code",
    "description": "Crea códigos QR estáticos gratis para enlaces, Wi-Fi y contactos. Descarga PNG, SVG o PDF, o compra un código permanente editable."
  },
  "/create": {
    "title": "Crear un código QR permanente | Lifetime QR Code",
    "description": "Crea un código QR editable por 29 € en un solo pago, IVA incluido. Cambia su destino después de imprimirlo y gestiónalo en tu cuenta."
  },
  "/pricing": {
    "title": "Precios de códigos QR | Lifetime QR Code",
    "description": "Un código permanente por 29 €, 10 por 199 € o 50 por 690 €, IVA incluido. Compara compras únicas y planes Business y Agency."
  },
  "/packs": {
    "title": "Paquetes de códigos QR permanentes | Lifetime QR Code",
    "description": "Compra 10 o 50 códigos QR permanentes como créditos y créalos cuando los necesites. Un solo pago, sin suscripción obligatoria."
  },
  "/codex": {
    "title": "Nuestra promesa QR | Lifetime QR Code",
    "description": "Conoce las diez reglas de nuestros códigos QR permanentes, la promesa sobre códigos pagados y las causas de suspensión."
  },
  "/developers": {
    "title": "API de códigos QR para desarrolladores | Lifetime QR Code",
    "description": "Consulta la documentación de la API para crear y gestionar códigos QR permanentes, consultar escaneos y usar webhooks."
  },
  "/support": {
    "title": "Ayuda y asistencia QR | Lifetime QR Code",
    "description": "Obtén ayuda con códigos QR gratis y de pago, el inicio de sesión, las compras, la facturación y los problemas técnicos."
  },
  "/terms": {
    "title": "Condiciones de uso | Lifetime QR Code",
    "description": "Lee las condiciones vinculantes en inglés para códigos QR gratis y permanentes, paquetes, planes y API."
  },
  "/refund-policy": {
    "title": "Política de reembolso | Lifetime QR Code",
    "description": "Consulta la política de reembolso en inglés para códigos QR permanentes, paquetes, suscripciones y códigos que no funcionan."
  },
  "/privacy": {
    "title": "Política de privacidad | Lifetime QR Code",
    "description": "La política en inglés explica los datos de cuenta y escaneo, las cookies y tus derechos de privacidad."
  },
  "/dpa": {
    "title": "Acuerdo de tratamiento de datos | Lifetime QR Code",
    "description": "Lee el acuerdo en inglés sobre cómo Axion Web Studio Limited trata datos personales para clientes empresariales."
  },
  "/url-qr-code-generator": {
    "title": "Generador de códigos QR de URL gratis",
    "description": "Convierte un enlace web en un código QR gratis sin cuenta. Descarga PNG, SVG o PDF y prueba el código antes de imprimirlo."
  },
  "/wifi-qr-code-generator": {
    "title": "Generador de códigos QR Wi-Fi gratis",
    "description": "Crea un código QR para que tus invitados se conecten a tu Wi-Fi sin introducir la contraseña. Descárgalo e imprímelo gratis."
  },
  "/vcard-qr-code-generator": {
    "title": "Generador de códigos QR vCard gratis",
    "description": "Comparte tus datos de contacto con un código QR. Crea una vCard gratis que abra un contacto en un teléfono compatible."
  },
  "/whatsapp-qr-code-generator": {
    "title": "Generador de códigos QR WhatsApp gratis",
    "description": "Crea un código QR para abrir una conversación de WhatsApp. Añade un número y un mensaje opcional y descárgalo gratis."
  },
  "/text-qr-code-generator": {
    "title": "Generador de códigos QR de texto gratis",
    "description": "Guarda un texto breve en un código QR gratis. Descarga la imagen y compártela sin iniciar sesión."
  },
  "/email-qr-code-generator": {
    "title": "Generador de códigos QR de correo gratis",
    "description": "Crea un código QR gratis que abra un correo nuevo con el destinatario, el asunto y el mensaje ya escritos."
  },
  "/phone-qr-code-generator": {
    "title": "Generador de códigos QR de teléfono gratis",
    "description": "Crea un código QR gratis que abra un número en el marcador. Descárgalo y pruébalo antes de imprimirlo."
  },
  "/sms-qr-code-generator": {
    "title": "Generador de códigos QR de SMS gratis",
    "description": "Crea un código QR gratis que abra un SMS a un número elegido con un mensaje opcional predefinido."
  },
  "/location-qr-code-generator": {
    "title": "Generador de códigos QR de ubicación gratis",
    "description": "Comparte un lugar con un código QR gratis que abra coordenadas en un mapa. Descarga PNG, SVG o PDF para imprimir."
  },
  "/dynamic-qr-code": {
    "title": "Códigos QR dinámicos editables",
    "description": "Descubre cómo cambiar el destino de un código QR dinámico sin volver a imprimirlo. Compra un código permanente con un solo pago."
  },
  "/qr-code-for-restaurant-menu": {
    "title": "Códigos QR para menús de restaurante",
    "description": "Comparte tu menú con un código QR en tarjetas de mesa o carteles. Elige un código estático gratis o uno permanente editable."
  },
  "/qr-code-for-business-cards": {
    "title": "Códigos QR para tarjetas de presentación",
    "description": "Comparte tus datos desde una tarjeta impresa. Usa un código QR de contacto gratis o elige uno permanente editable."
  },
  "/qr-code-for-google-reviews": {
    "title": "Códigos QR para reseñas de Google",
    "description": "Ayuda a tus clientes a encontrar tu enlace de reseñas de Google con un código QR en recibos, carteles o tarjetas. Créalo gratis."
  },
  "/qr-code-for-events": {
    "title": "Códigos QR para eventos",
    "description": "Comparte información u horarios de eventos mediante un código QR en entradas y carteles. Elige uno estático o permanente editable."
  },
  "/qr-code-for-packaging": {
    "title": "Códigos QR para envases de productos",
    "description": "Enlaza los envases impresos a instrucciones, información de productos o sitios web. Elige un código estático o permanente editable."
  },
  "/qr-code-for-real-estate": {
    "title": "Códigos QR para inmobiliarias",
    "description": "Comparte anuncios de inmuebles con códigos QR en carteles y folletos. Elige un código permanente si el enlace puede cambiar."
  },
  "/login": {
    "title": "Iniciar sesión | Lifetime QR Code",
    "description": "Inicia sesión con tu correo para gestionar tus códigos QR permanentes y tu cuenta."
  },
  "/report": {
    "title": "Denunciar un código QR peligroso",
    "description": "Denuncia un código QR impreso que lleve a un destino peligroso o abusivo."
  },
  "/create/done": {
    "title": "Resultado del pago del código QR",
    "description": "Consulta el resultado de la compra y accede a tu código QR permanente cuando esté listo."
  },
  "/packs/done": {
    "title": "Resultado del pago del paquete QR",
    "description": "Consulta el resultado de la compra de tu paquete y accede a tus créditos."
  },
  "/pricing/done": {
    "title": "Resultado del pago de la suscripción",
    "description": "Consulta el resultado del pago de tu suscripción Business o Agency."
  },
  "/dashboard": {
    "title": "Mis códigos QR | Lifetime QR Code",
    "description": "Gestiona tus códigos QR permanentes, destinos, carpetas, etiquetas y tu cuenta."
  },
  "/dashboard/api": {
    "title": "Configuración de la API de QR",
    "description": "Gestiona las claves API y la configuración de tu cuenta de códigos QR."
  },
  "/dashboard/bulk": {
    "title": "Creación masiva de códigos QR",
    "description": "Crea varios códigos QR permanentes con los créditos de tu cuenta."
  },
  "/dashboard/receipts": {
    "title": "Recibos de compra | Lifetime QR Code",
    "description": "Consulta los recibos de las compras realizadas con tu cuenta."
  },
  "/dashboard/receipts/[orderId]": {
    "title": "Recibo de compra | Lifetime QR Code",
    "description": "Consulta el recibo de una compra seleccionada en tu cuenta."
  },
  "/dashboard/scans/[id]": {
    "title": "Estadísticas de escaneos QR",
    "description": "Consulta las estadísticas de escaneos de un código QR permanente seleccionado."
  },
  "/admin": {
    "title": "Administración general de códigos QR",
    "description": "Vista administrativa restringida del servicio Lifetime QR Code."
  },
  "/admin/codes": {
    "title": "Lista administrativa de códigos QR",
    "description": "Lista administrativa restringida de los códigos QR."
  },
  "/admin/codes/[id]": {
    "title": "Detalles de moderación de códigos QR",
    "description": "Detalles administrativos restringidos de un código QR seleccionado."
  },
  "/admin/orders": {
    "title": "Administración de pedidos QR",
    "description": "Vista administrativa restringida de los pedidos."
  },
  "/admin/reports": {
    "title": "Denuncias de abuso de códigos QR",
    "description": "Lista administrativa restringida de denuncias sobre códigos QR peligrosos."
  },
  "/admin/users": {
    "title": "Administración de usuarios QR",
    "description": "Vista administrativa restringida de las cuentas de usuario."
  },
  "/admin/waitlist": {
    "title": "Administración de lista de espera QR",
    "description": "Vista administrativa restringida de las inscripciones en la lista de espera."
  },
  "/digest/unsubscribe": {
    "title": "Cancelar resúmenes de escaneos",
    "description": "Gestiona tu preferencia de correo para los resúmenes semanales de escaneos QR."
  },
  "/invite/[token]": {
    "title": "Aceptar una invitación de equipo",
    "description": "Consulta una invitación para unirte a una cuenta de Lifetime QR Code."
  },
  "/transfer/[token]": {
    "title": "Aceptar una transferencia de QR",
    "description": "Consulta una oferta para transferir un código QR permanente a tu cuenta."
  },
  "/[...missing]": {
    "title": "Página no encontrada | Lifetime QR Code",
    "description": "No se encontró la página solicitada. Vuelve al generador de códigos QR gratis."
  },
  "/dashboard/team": {"title": "Equipo | Lifetime QR Code", "description": "Gestiona los miembros de tu equipo."},
  "/dashboard/clients": {"title": "Clientes | Lifetime QR Code", "description": "Gestiona los espacios de clientes de tu cuenta."},
  "/dashboard/clients/[id]": {"title": "Informe del cliente | Lifetime QR Code", "description": "Consulta los códigos y escaneos de un cliente."},
  "/dashboard/brand-kits": {"title": "Conjuntos de marca | Lifetime QR Code", "description": "Gestiona los conjuntos de marca de códigos QR guardados en tu cuenta."},
  "/gs1-digital-link-generator": {
    "title": "Generador gratis de códigos QR GS1 Digital Link",
    "description": "Escriba un GTIN y su sitio web para crear un código QR GS1 Digital Link para envases. Gratis y sin registro. Descargue SVG, PNG o PDF."
  },
};

export default es;
