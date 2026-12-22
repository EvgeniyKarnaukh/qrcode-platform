const copy = {
  "title": "Centro de ayuda",
  "lead": "Encuentre guías prácticas para crear, imprimir y gestionar sus códigos QR.",
  "gettingStarted": "Primeros pasos",
  "design": "Diseño e impresión",
  "organization": "Paquetes y organización",
  "account": "Cuenta y seguridad",
  "allGuides": "Todas las guías",
  "openTool": "Abrir la herramienta",
  "moreHelp": "¿Necesita más ayuda?",
  "faq": "Preguntas frecuentes",
  "support": "Contactar con soporte",
  "articles": {
    "create-free": {
      "title": "Crear un código QR gratuito",
      "summary": "Cree un código estático sin cuenta ni pago.",
      "steps": [
        "Abra el generador gratuito y elija qué debe abrir el código.",
        "Rellene los campos solicitados. La vista previa se actualiza mientras escribe.",
        "Pruebe el código con su teléfono y elija PNG, SVG, PDF o Imprimir. Un código estático no se puede editar después de imprimirlo."
      ]
    },
    "create-permanent": {
      "title": "Crear un código QR permanente",
      "summary": "Pague una sola vez por un código editable después de imprimir.",
      "steps": [
        "Abra el formulario de código permanente y seleccione el tipo de contenido. Para un sitio web, introduzca una dirección HTTPS segura.",
        "Añada un nombre opcional, elija el diseño y lea y acepte las condiciones y la entrega inmediata.",
        "Pague de forma segura o use un crédito disponible. Descargue el código terminado e inicie sesión con el correo de compra para gestionarlo."
      ]
    },
    "sign-in": {
      "title": "Iniciar sesión en su cuenta",
      "summary": "Use un enlace de un solo uso por correo, sin contraseña.",
      "steps": [
        "Abra la página de inicio de sesión e introduzca el correo que usó para comprar los códigos.",
        "Solicite un enlace de acceso y abra el correo en este dispositivo. Revise el correo no deseado si no llega.",
        "Abra el enlace una vez en el plazo de una hora. Si caducó o ya se utilizó, solicite otro."
      ]
    },
    "edit-destination": {
      "title": "Cambiar el enlace de un código impreso",
      "summary": "Actualice el destino sin reemplazar el código QR impreso.",
      "steps": [
        "Inicie sesión y localice el código permanente de sitio web en Mis códigos.",
        "Elija cambiar el enlace, introduzca la nueva dirección HTTPS y guarde.",
        "Espere aproximadamente un minuto y escanee el código impreso para comprobar el nuevo destino."
      ]
    },
    "edit-content": {
      "title": "Cambiar el contenido de un código alojado",
      "summary": "Actualice los datos de un código permanente de contacto, texto u otro contenido alojado.",
      "steps": [
        "En Mis códigos, encuentre el código permanente con contenido alojado.",
        "Elija cambiar el contenido y edite los campos de su tipo actual.",
        "Guarde y pruebe el código original. La imagen no cambia; cualquiera que lo escanee verá el contenido actualizado."
      ]
    },
    "style-qr-code": {
      "title": "Personalizar un código QR",
      "summary": "Ajuste colores, formas, logotipos y marcos sin cambiar el destino.",
      "steps": [
        "En el generador seleccione un estilo predefinido o abra los ajustes adicionales.",
        "Mantenga el código oscuro sobre fondo claro. Añada un logotipo o marco solo si el código sigue siendo legible.",
        "Para un código permanente existente, elija cambiar el diseño en Mis códigos, guarde los cambios y descargue la nueva imagen."
      ]
    },
    "download-qr-code": {
      "title": "Descargar imágenes de un código QR",
      "summary": "Elija el formato de imagen o documento adecuado para su uso.",
      "steps": [
        "Complete el formulario del generador o abra un código comprado en Mis códigos.",
        "Elija Descargar PNG para una imagen o SVG para un gráfico escalable.",
        "Para un código gratuito, también puede usar PDF o Imprimir. El PDF solo conserva los colores; para formas, logotipo y marco use SVG o Imprimir."
      ]
    },
    "print-qr-code": {
      "title": "Imprimir un código QR",
      "summary": "Prepare un código para un cartel, una tarjeta de mesa o pegatinas.",
      "steps": [
        "En el generador gratuito, elija el tamaño de impresión (A4, A5, tarjeta de visita o pegatinas) y después Imprimir.",
        "Para un código comprado, descargue el SVG o PNG e insértelo en el diseño de impresión.",
        "Conserve el margen libre alrededor del código, imprima una muestra al tamaño previsto y escanéela antes de imprimir más copias."
      ]
    },
    "test-qr-code": {
      "title": "Probar un código QR",
      "summary": "Compruebe la legibilidad con un teléfono real antes de imprimir.",
      "steps": [
        "Complete el código y observe la vista previa y los avisos de contraste o comprobación de escaneo.",
        "Escanee la vista previa en pantalla con la cámara del teléfono y verifique el enlace o contenido.",
        "Imprima una muestra al tamaño previsto y pruébela con una iluminación habitual. Si falla, agrande el código, use colores más oscuros o retire los efectos."
      ]
    },
    "buy-pack": {
      "title": "Comprar un paquete de códigos",
      "summary": "Añada créditos para códigos permanentes a su cuenta en un solo pago.",
      "steps": [
        "Abra la página de paquetes y seleccione 10 o 50 códigos.",
        "Lea el precio y las condiciones, acepte la entrega inmediata y seleccione el botón de compra.",
        "Complete el pago. Inicie sesión con el correo del pago para ver sus créditos en Mis códigos. No caducan."
      ]
    },
    "use-credits": {
      "title": "Crear un código con créditos",
      "summary": "Gaste un crédito en vez de pagar otro código.",
      "steps": [
        "Inicie sesión con el correo vinculado a sus créditos disponibles.",
        "En Mis códigos, elija un nuevo código permanente y rellene los campos de contenido.",
        "Elija usar un crédito en lugar del botón de pago. Descargue el código terminado y gestiónelo en Mis códigos."
      ]
    },
    "bulk-csv": {
      "title": "Crear códigos en lote desde CSV",
      "summary": "Cree varios códigos permanentes de sitios web con sus créditos.",
      "steps": [
        "Inicie sesión y elija la creación en lote en Mis códigos.",
        "Suba un CSV con una columna url o link y otra opcional name, con hasta 500 filas; o pegue un enlace HTTPS por línea.",
        "Compruebe que dispone de un crédito por fila y cree los códigos. Corrija las filas señaladas y vuelva a enviar. Descargue el ZIP con los SVG y la tabla de enlaces."
      ]
    },
    "find-codes": {
      "title": "Encontrar un código en el panel",
      "summary": "Busque y filtre rápidamente sus códigos permanentes, incluidos los archivados.",
      "steps": [
        "Inicie sesión y abra Mis códigos.",
        "Introduzca un nombre, código corto o destino en la búsqueda de códigos. Los resultados se actualizan mientras escribe.",
        "Filtre por carpeta, etiqueta o estado. Borre los filtros para volver a la lista completa y despliegue el archivo si lo necesita."
      ]
    },
    "organize-codes": {
      "title": "Organizar códigos con carpetas y etiquetas",
      "summary": "Agrupe sus códigos sin afectar a los enlaces impresos.",
      "steps": [
        "Abra Mis códigos y despliegue la gestión de carpetas y etiquetas.",
        "Cree una carpeta o etiqueta. Cambie el nombre o elimine las existentes si lo necesita.",
        "En el código, abra la organización, seleccione como máximo una carpeta y las etiquetas que desee, y guarde. Eliminar una etiqueta no elimina los códigos."
      ]
    },
    "archive-code": {
      "title": "Archivar o restaurar un código",
      "summary": "Oculte un código de la lista activa sin detenerlo.",
      "steps": [
        "Encuentre el código en Mis códigos y elija archivarlo.",
        "El código sigue redirigiendo. Encuéntrelo en la sección archivada o con el filtro de estado archivado.",
        "Elija volver a la lista activa para que aparezca allí de nuevo."
      ]
    },
    "export-data": {
      "title": "Exportar sus códigos y datos",
      "summary": "Guarde una copia propia de los enlaces cortos, destinos y pedidos.",
      "steps": [
        "Inicie sesión y abra Mis códigos. Desplácese hasta Sus datos.",
        "Elija Descargar CSV para hojas de cálculo o Descargar JSON para códigos y pedidos.",
        "Descargue todos los códigos en ZIP si también quiere las imágenes y la tabla de enlaces."
      ]
    },
    "receipts": {
      "title": "Obtener un recibo o factura con IVA",
      "summary": "Encuentre e imprima el recibo de una compra.",
      "steps": [
        "Al pagar, añada los datos de empresa y número de IVA si corresponde.",
        "Inicie sesión con el correo usado en el pago y abra los recibos en Mis códigos.",
        "Abra la compra correspondiente y elija imprimir o guardar como PDF."
      ]
    },
    "scan-statistics": {
      "title": "Consultar o desactivar las estadísticas de escaneo",
      "summary": "Vea los recuentos diarios o desactive el recuento en un código.",
      "steps": [
        "En Mis códigos, localice un código permanente y abra sus estadísticas de escaneos.",
        "Seleccione el periodo disponible y consulte los recuentos por día, país, dispositivo y sistema. Los días se expresan en UTC.",
        "Desactive el recuento para dejar de contar nuevos escaneos sin detener el código. Vuelva a activarlo cuando quiera y gestione los correos semanales en la misma página."
      ]
    },
    "manage-subscription": {
      "title": "Gestionar o cancelar una suscripción",
      "summary": "Cambie su plan Business o Agency sin perder sus códigos.",
      "steps": [
        "Inicie sesión y busque la sección de suscripción en Mis códigos.",
        "Elija gestionar o cancelar para abrir el portal de facturación. Revise el cambio o la cancelación y confirme allí.",
        "Si cancela, las herramientas seguirán disponibles hasta el final del periodo pagado. Conserva los códigos y los créditos sin usar."
      ]
    },
    "report-abuse": {
      "title": "Cómo denunciar un código QR peligroso",
      "summary": "Envíenos un aviso si uno de nuestros códigos lleva a contenido dañino.",
      "steps": [
        "Abra el enlace para denunciar un código QR en el pie de página. Introduzca el enlace corto impreso debajo del código.",
        "Seleccione el motivo, describa lo ocurrido si lo desea y añada un correo si quiere recibir respuesta.",
        "Envíe el aviso. Una persona lo revisa en 24 horas. Si introdujo credenciales, cambie la contraseña; si introdujo datos de pago, contacte con su banco."
      ]
    }
  }
};
export default copy;
