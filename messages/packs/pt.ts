const pt = {
  packDone: {
    "title": {
      "one": "{count} código é seu",
      "other": "{count} códigos são seus"
    },
    "text": "Use-os agora ou mais tarde. Nunca expiram.",
    "oneByOne": "Um a um"
  },

  meta: {
    title: "Pacotes de códigos QR: 10 por {price10}, 50 por {price50} | {brand}",
    description:
      "Compre códigos QR dinâmicos permanentes em pacotes e crie-os um a um, a partir de uma lista ou CSV. Um pagamento, sem subscrição nem renovação.",
    doneTitle: "O seu pacote de códigos | {brand}",
    bulkTitle: "Criar códigos em série | {brand}",
  },
  nav: { oneCode: "Um código", myCodes: "Os meus códigos", buyPack: "Comprar um pacote" },

  packs: {
    "codeNote": "{perCode} por código, poupe {percent}%",
    "payFor": "Pagar {price} por {count} códigos",
    "needOne": "Preciso de um só código, {price}",
    title: "Compre um pacote de códigos",
    lead: "Pague uma vez. Crie cada código quando precisar.",
    canceled: "O pagamento foi cancelado, nada foi cobrado.",
    balance: { one: "Resta-lhe {count} crédito.", other: "Restam-lhe {count} créditos." },
    makeNow: "Criar códigos agora",
    pack_10: { title: "10 códigos permanentes", fit: "Mesas, quartos, uma pequena loja ou alguns anúncios." },
    pack_50: { title: "50 códigos permanentes", fit: "Espaços, agências imobiliárias, produtos, eventos." },
    buy: "Comprar um pacote",
    opening: "A abrir o pagamento seguro…",
    consent: "Quero criar códigos já. Aceito que o meu direito de livre resolução de 14 dias termine para cada código assim que o criar.",
    accept: "Ao pagar, aceita os {terms} e a {refund}.",
    terms: "Termos",
    refund: "política de reembolso",
    errors: {
      "bad-sku": "Escolha um pacote.",
      consent: "Marque a caixa para confirmar. Precisamos do seu acordo para entregar os códigos de imediato.",
      "checkout-failed": "Não conseguimos abrir a página de pagamento. Tente de novo dentro de um minuto.",
    },
    points: ["Os códigos por usar nunca expiram","Altere qualquer link depois de imprimir","Crie muitos de uma vez a partir de uma lista ou de um ficheiro CSV"],
  },

  done: {
    confirming: "A confirmar o seu pagamento…",
    processingTitle: "O pagamento está a ser processado",
    processingBody: "O seu banco ainda está a confirmar o pagamento. Os créditos aparecem na sua conta assim que for confirmado.",
    checkAgain: "Verificar de novo",
    notFoundTitle: "Não encontrámos este pagamento",
    notFoundBody: "Se pagou, os seus créditos estão seguros. Inicie sessão com o email usado no pagamento para os ver.",
    signIn: "Iniciar sessão",
    balance: { one: "Tem agora {count} crédito.", other: "Tem agora {count} créditos." },
    makeCodes: "Criar os meus códigos",
    otherEmail: "Os créditos estão em {email}. Inicie sessão com esse email para os usar. Enviamos um link de utilização única, sem palavra-passe.",
    signInAndMake: "Iniciar sessão e criar os meus códigos",
  },

  bulk: {
    title: "Criar códigos em série",
    loading: "A carregar os seus créditos…",
    noCredits: "Já não tem créditos. {link} para criar códigos em série.",
    buyLink: "Compre 10 ou 50 códigos",
    form: {
      listLabel: "Links, um por linha",
      placeholder: "https://yourcafe.com/menu\nMesa 2, https://yourcafe.com/table-2",
      making: "A criar os seus códigos…",
      rowProblem: "Linha {line}: “{value}”. {problem}",
      rowProblemEmpty: "Linha {line}: {problem}",
      errors: {
        "signed-out": "A sua sessão terminou. Inicie sessão de novo.",
        "file-too-big": "Este ficheiro é demasiado grande. Carregue no máximo 1000 linhas.",
        failed: "Não conseguimos criar os códigos. Nenhum crédito foi gasto. Tente de novo.",
        empty: "Adicione pelo menos um link, um por linha, ou carregue um ficheiro CSV.",
        "too-many-rows": "São mais de 1000 códigos. Divida a lista e crie-os por partes.",
        "no-link-column": "Não encontrámos uma coluna de links. Dê-lhe o nome url ou link, ou coloque um link por linha.",
        "not-enough-credits": "Esta lista precisa de {needed} créditos e tem {balance}. Compre um pacote ou encurte a lista.",
        "invalid-rows": { one: "{count} linha precisa de correção. Ainda não foi criado nenhum código.", other: "{count} linhas precisam de correção. Ainda não foi criado nenhum código." },
      },
      destination: {
        empty: "Introduza o link que este código deve abrir.",
        "too-long": "Este link é demasiado longo. Use um endereço mais curto.",
        "control-characters": "O link tem caracteres ocultos. Cole-o de novo ou escreva-o.",
        "not-http": "Use um endereço web que comece por https://",
        "not-https": "Use um endereço seguro que comece por https://. Os códigos permanentes só abrem sites encriptados, para proteger quem os lê.",
        credentials: "Retire o nome e o @ antes do endereço. Links assim são usados para imitar sites de confiança.",
        "incomplete-host": "Indique o endereço completo, por exemplo https://yourcafe.com",
        invalid: "Isto não parece um endereço web. Experimente https://yourcafe.com",
        unsafe: "A Google assinala esta página como perigosa (phishing ou malware), por isso um código não a pode abrir.",
      },
    },
  },

  credits: {
    dashboardNote: { one: "Tem {count} crédito do seu pacote.", other: "Tem {count} créditos do seu pacote." },
    makeCodes: "Criar códigos",
    makeMany: "Criar em série",
    downloadAll: "Descarregar tudo em ZIP",
    packsLink: "Pacotes de 10 e de 50",
    useCredit: { one: "Usar 1 crédito (resta {count})", other: "Usar 1 crédito (restam {count})" },
    making: "A criar o seu código…",
    errors: {
      "signed-out": "A sua sessão terminou. Inicie sessão de novo para usar os seus créditos.",
      "no-credits": "Já não tem créditos. Pague este código ou compre um pacote.",
      unsafe:
        "A Google assinala esta página como perigosa (phishing ou malware), por isso um código não a pode abrir. Se o site for seu, verifique-o na Google Search Console e tente de novo.",
      failed: "Não conseguimos criar o código. Nenhum crédito foi gasto. Tente de novo.",
    },
    packPaidTitle: "O seu pacote está pago",
    packPaidBody: "Tem {count} créditos para códigos em {email}.",
  },
};
export default pt;
