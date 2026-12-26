const pt = {
  bulk: {
    "balanceShort": {
      "one": "Tem {count} crédito. Um código usa um.",
      "other": "Tem {count} créditos. Um código usa um."
    },
    "addTitle": "Adicione a sua lista",
    "addText": "Um ficheiro CSV do Excel ou do Google Sheets, até 1000 links.",
    "dropHere": "Largue o ficheiro aqui",
    "chooseFile": "Escolher um ficheiro",
    "pasteLinks": "Ou colar links",
    "pasteTitle": "Colar links",
    "pasteText": "Um por linha. O nome antes do link é opcional.",
    "next": "Seguinte",
    "checking": "A verificar a sua lista…",
    "checkTitle": {
      "one": "{count} código para criar",
      "other": "{count} códigos para criar"
    },
    "checkText": "Percorra a lista. Não encontrámos erros nos links.",
    "more": "e mais {count}",
    "make": {
      "one": "Criar {count} código",
      "other": "Criar {count} códigos"
    },
    "takes": {
      "one": "Usa {count} dos seus {balance} créditos. Pode alterar qualquer link mais tarde.",
      "other": "Usa {count} dos seus {balance} créditos. Pode alterar qualquer link mais tarde."
    },
    "fixTitle": "A lista precisa de correção",
    "otherList": "Escolher outra lista",
    "ready": {
      "one": "{count} código está pronto",
      "other": "{count} códigos estão prontos"
    },
    "readyText": "Um ficheiro ZIP com todas as imagens para impressão, uma folha de cálculo e um relatório PDF para o seu cliente.",
    "downloadAll": "Transferir tudo",
    "addNames": "Adicionar nomes ao relatório",
    "onlyReport": "Só o relatório",
    "lost": "A ligação foi interrompida e os códigos podem já estar prontos. Recarregue a página e veja em «Listas anteriores» antes de tentar novamente.",
    "optional": "(opcional)",
    "done": "Concluído"
  },
  download: {
    reportTitle: "Nomes no relatório",
    reportHelp: "Opcional. Aparecem na primeira página do PDF e não são guardados.",
    project: "Projeto",
    customer: "Cliente",
    earlier: "Listas anteriores",
  },
  report: {
    title: "Relatório de códigos QR",
    project: "Projeto",
    customer: "Cliente",
    codes: "Códigos neste relatório",
    working: "Códigos a funcionar em {date}",
    made: "Códigos criados em",
    shortLinks: "Endereço dos links curtos",
    damage: "Resistência a danos",
    damageValue: "Nível de correção de erros Q: um código continua legível mesmo com até cerca de 25% dos seus dados danificados",
    files: "Ficheiros",
    filesValue: "SVG para imprimir em qualquer tamanho, PNG de pelo menos 100 mm a 300 dpi, lista CSV de todos os códigos",
    service: "Serviço de códigos QR",
    serviceValue: "{brand}, {company}, Irlanda. Número de registo da empresa {cro}, número de IVA {vat}",
    promiseTitle: "Como funcionam estes códigos",
    promise: [
      "Cada código abre um link curto que leva ao endereço indicado na lista. O endereço pode ser alterado mais tarde sem voltar a imprimir o código.",
      "Os códigos não têm data de validade nem taxa anual. Continuam a funcionar mesmo que a conta que os criou deixe de pagar uma subscrição.",
      "Um código só deixa de funcionar se for usado para fraude ou abuso, se o seu pagamento for reembolsado ou se o seu pagamento for contestado.",
    ],
    listTitle: "Todos os códigos",
    stopped: "Desligado",
    missingCharacters: "Alguns caracteres não podem ser apresentados neste relatório e aparecem como “?”. A lista CSV tem os nomes completos.",
    page: "Página {page} de {total}",
  },
};
export default pt;
