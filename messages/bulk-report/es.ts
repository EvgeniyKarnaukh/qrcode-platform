const es = {
  bulk: {
    "balanceShort": {
      "one": "Tiene {count} crédito. Un código usa uno.",
      "other": "Tiene {count} créditos. Un código usa uno."
    },
    "addTitle": "Añada su lista",
    "addText": "Un archivo CSV de Excel o de Hojas de cálculo de Google, hasta 1000 enlaces.",
    "dropHere": "Suelte el archivo aquí",
    "chooseFile": "Elegir un archivo",
    "pasteLinks": "O pegar enlaces",
    "pasteTitle": "Pegar enlaces",
    "pasteText": "Uno por línea. El nombre antes del enlace es opcional.",
    "next": "Siguiente",
    "checking": "Comprobando su lista…",
    "checkTitle": {
      "one": "{count} código por crear",
      "other": "{count} códigos por crear"
    },
    "checkText": "Revise la lista. No hemos encontrado errores en los enlaces.",
    "more": "y {count} más",
    "make": {
      "one": "Crear {count} código",
      "other": "Crear {count} códigos"
    },
    "takes": {
      "one": "Usa {count} de sus {balance} créditos. Puede cambiar cualquier enlace más tarde.",
      "other": "Usa {count} de sus {balance} créditos. Puede cambiar cualquier enlace más tarde."
    },
    "fixTitle": "Hay que corregir la lista",
    "otherList": "Elegir otra lista",
    "ready": {
      "one": "{count} código está listo",
      "other": "{count} códigos están listos"
    },
    "readyText": "Un archivo ZIP con todas las imágenes para imprimir, una hoja de cálculo y un informe PDF para su cliente.",
    "downloadAll": "Descargar todo",
    "addNames": "Añadir nombres al informe",
    "onlyReport": "Solo el informe",
    "lost": "Se perdió la conexión y puede que los códigos ya estén listos. Vuelva a cargar la página y mire en «Listas anteriores» antes de intentarlo de nuevo.",
    "optional": "(opcional)",
    "done": "Listo"
  },
  download: {
    reportTitle: "Nombres en el informe",
    reportHelp: "Opcional. Aparecen en la primera página del PDF y no se guardan.",
    project: "Proyecto",
    customer: "Cliente",
    earlier: "Listas anteriores",
  },
  report: {
    title: "Informe de códigos QR",
    project: "Proyecto",
    customer: "Cliente",
    codes: "Códigos en este informe",
    working: "Códigos en funcionamiento el {date}",
    made: "Códigos creados el",
    shortLinks: "Dirección de los enlaces cortos",
    damage: "Resistencia a los daños",
    damageValue: "Corrección de errores de nivel Q: un código se puede leer aunque esté dañado hasta un 25 % de sus datos, aproximadamente",
    files: "Archivos",
    filesValue: "SVG para imprimir a cualquier tamaño, PNG de al menos 100 mm a 300 ppp, lista CSV de todos los códigos",
    service: "Servicio de códigos QR",
    serviceValue: "{brand}, {company}, Irlanda. Número de registro mercantil {cro}, número de IVA {vat}",
    promiseTitle: "Cómo funcionan estos códigos",
    promise: [
      "Cada código abre un enlace corto que lleva a la dirección indicada en la lista. La dirección se puede cambiar más adelante sin volver a imprimir el código.",
      "Los códigos no tienen fecha de caducidad ni cuota anual. Siguen funcionando aunque la cuenta que los creó deje de pagar una suscripción.",
      "Un código solo se detiene si se usa para un fraude o un abuso, si se reembolsa su pago o si se disputa su pago.",
    ],
    listTitle: "Todos los códigos",
    stopped: "Detenido",
    missingCharacters: "Algunos caracteres no se pueden mostrar en este informe y aparecen como «?». La lista CSV contiene los nombres completos.",
    page: "Página {page} de {total}",
  },
};
export default es;
