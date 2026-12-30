const copy = {
  "ask": "Como podemos ajudar?",
  "search": "Procurar na ajuda",
  "searchExample": "Procurar, por exemplo: imprimir",
  "start": "Comece aqui",
  "nothing": "Nada encontrado. Tente outra palavra ou escreva-nos.",
  "write": "Escreva-nos",
  "writeText": "Uma pessoa responde no prazo de 2 dias úteis",
  "next": "Leia a seguir",
  "results": "Artigos encontrados: {count}",
  title: "Centro de ajuda",
  lead: "Encontre instruções práticas para criar, imprimir e gerir os seus códigos QR.",
  gettingStarted: "Primeiros passos",
  design: "Design e impressão",
  organization: "Pacotes e organização",
  account: "Conta e segurança",
  allGuides: "Todos os guias",
  openTool: "Abrir a ferramenta",
  moreHelp: "Precisa de mais ajuda?",
  faq: "Perguntas frequentes",
  support: "Contactar o apoio",
  articles: {
    "make-page": {
      "title": "Criar uma página para o seu código",
      "summary": "Mostre o seu negócio após a leitura, sem ter um site.",
      "steps": [
        "Ao criar um código permanente, escolha \"Uma página que criamos para si\". Adicione o nome, um texto curto e uma imagem e pague ou use um crédito.",
        "Abra o código em Os meus códigos e escolha Editar. Ative o que precisa, como o botão principal, os contactos e o horário.",
        "Guarde e leia o código. Pode alterar a página em qualquer altura; o código impresso fica igual."
      ]
    },
    "page-photo": {
      "title": "Usar a sua foto numa página",
      "summary": "Troque o desenho por uma foto do seu espaço ou trabalho.",
      "steps": [
        "Abra a página no editor e escolha Imagem e cor, depois A sua própria foto.",
        "Escolha um JPG, PNG ou WebP até 12 MB. Cortamos ao centro, por isso mantenha o motivo no meio.",
        "Use apenas fotos que possa publicar. O local e a hora que o telemóvel guarda no ficheiro são removidos antes de o guardarmos."
      ]
    },
    "receive-requests": {
      "title": "Receber pedidos de uma página",
      "summary": "Ative o formulário de contacto. Para Business e Agency.",
      "steps": [
        "No editor, ative o Formulário de contacto e escolha o que perguntar. Nome e telefone ou e-mail são sempre pedidos.",
        "Verifique o endereço em Enviar pedidos para. Um endereço novo tem primeiro de ser confirmado pelo destinatário.",
        "Faça um teste no telemóvel. Cada pedido chega por e-mail e fica em Pedidos, onde pode responder, marcar como tratado ou eliminar."
      ]
    },
    "connect-crm": {
      "title": "Enviar pedidos para o seu CRM",
      "summary": "Encaminhe cada pedido com o Zapier ou o Make. Para Business e Agency.",
      "steps": [
        "Crie um webhook no Make ou no Zapier e copie o endereço. O Zapier exige um plano pago; o Make tem um gratuito.",
        "Na sua conta abra Ligações, Outro CRM, cole o endereço e guarde. No telemóvel, Ligações está na página Pedidos.",
        "Envie um pedido de teste e escolha o seu CRM como passo seguinte no Make ou no Zapier."
      ]
    },
    "booking-link": {
      "title": "Adicionar um botão de marcação",
      "summary": "Abre o Calendly, o Booksy ou outra página de marcações. Para Business e Agency.",
      "steps": [
        "Copie o link público da sua página de marcações no serviço que usa.",
        "No editor, ative o Botão de marcação, cole o link e escolha o texto.",
        "Guarde, leia o código e toque no botão. As marcações são feitas e ficam no seu serviço, não connosco."
      ]
    },
    "page-after-plan": {
      "title": "O que acontece a uma página quando um plano termina",
      "summary": "A página fica. Só o formulário e a marcação ficam ocultos.",
      "steps": [
        "O código impresso continua a abrir a página, com nome, texto, botões de contacto e horário. Pode continuar a editá-los.",
        "O formulário e o botão de marcação desaparecem e deixam de chegar pedidos. Nada do que escreveu se perde.",
        "Os pedidos anteriores ficam na sua conta. Pode lê-los, transferi-los e eliminá-los. Volte a ter o plano e tudo regressa."
      ]
    },
    "create-free": {
      title: "Criar um código QR gratuito",
      summary: "Crie um código estático sem conta e sem pagamento.",
      steps: [
        "Abra o gerador gratuito e escolha o que o código deve abrir.",
        "Preencha os campos pedidos. A pré-visualização atualiza-se enquanto escreve.",
        "Teste o código com o telemóvel e escolha PNG, SVG, PDF ou Imprimir. Um código estático não pode ser editado depois de impresso.",
      ],
    },
    "create-permanent": {
      title: "Criar um código QR permanente",
      summary: "Pague uma única vez por um código que pode editar depois de imprimir.",
      steps: [
        "Abra o formulário do código permanente e escolha o tipo de conteúdo. Para um site, introduza um link HTTPS seguro.",
        "Adicione um nome opcional e escolha um design. Leia e aceite os termos e o consentimento para a entrega imediata.",
        "Pague em segurança ou use um crédito, se tiver. Descarregue o código final e depois inicie sessão com o email da compra para o gerir.",
      ],
    },
    "sign-in": {
      title: "Iniciar sessão na sua conta",
      summary: "Use um link de utilização única por email em vez de uma palavra-passe.",
      steps: [
        "Abra Iniciar sessão e introduza o endereço de email com que comprou os seus códigos.",
        "Escolha Enviar-me o link de acesso e abra o email neste dispositivo. Se não chegar, veja no spam.",
        "Abra o link uma única vez, no prazo de uma hora. Se expirou ou já foi usado, peça outro.",
      ],
    },
    "edit-destination": {
      title: "Alterar o link de um código impresso",
      summary: "Atualize o destino sem substituir o código QR impresso.",
      steps: [
        "Inicie sessão e encontre o código permanente do site em Os meus códigos.",
        "Abra o código. Escolha Editar, introduza o novo endereço HTTPS e guarde.",
        "Aguarde cerca de um minuto e leia o código impresso para confirmar o novo destino.",
      ],
    },
    "edit-content": {
      title: "Alterar o conteúdo alojado de um código QR",
      summary: "Atualize os dados de um código permanente com contacto, texto ou outro conteúdo alojado.",
      steps: [
        "Em Os meus códigos, encontre o código permanente com conteúdo alojado.",
        "Abra o código. Escolha Alterar conteúdo e edite os campos mostrados para esse tipo de código.",
        "Guarde e teste o código original. A imagem continua a mesma; quem o ler vê o conteúdo atualizado.",
      ],
    },
    "style-qr-code": {
      title: "Personalizar um código QR",
      summary: "Mude cores, formas, logótipo e moldura sem alterar o destino.",
      steps: [
        "No gerador, escolha um estilo pronto ou abra Mais definições para ver as opções individuais.",
        "Mantenha o código escuro sobre fundo claro. Adicione um logótipo ou uma moldura só se a pré-visualização continuar legível.",
        "Para um código permanente já existente, abra-o em Os meus códigos, escolha Design, edite e guarde o design e descarregue a nova imagem.",
      ],
    },
    "download-qr-code": {
      title: "Descarregar imagens de um código QR",
      summary: "Escolha o formato de imagem ou documento adequado ao seu uso.",
      steps: [
        "Preencha o formulário do gerador ou abra um código comprado em Os meus códigos.",
        "Escolha Descarregar PNG para uma imagem ou SVG para um gráfico redimensionável.",
        "Para PDF e Imprimir, abra PDF e impressão num código comprado. O PDF mantém apenas as cores; para formas, logótipo e moldura use SVG ou Imprimir.",
      ],
    },
    "print-qr-code": {
      title: "Imprimir um código QR",
      summary: "Prepare um código QR para um cartaz, um cartão de mesa ou uma folha de autocolantes.",
      steps: [
        "No gerador gratuito, ou após abrir um código e PDF e impressão em Os meus códigos, escolha o formato de impressão (A4, A5, cartão de visita ou autocolantes) e depois PDF ou Imprimir.",
        "Para um trabalho de impressão próprio, descarregue o SVG ou o PNG e coloque-o lá.",
        "Mantenha a margem vazia à volta do código, imprima uma amostra no tamanho final e leia-a antes de produzir as cópias.",
      ],
    },
    "test-qr-code": {
      title: "Testar um código QR",
      summary: "Verifique a legibilidade com um telemóvel real antes de imprimir.",
      steps: [
        "Complete o código e veja a pré-visualização e os avisos de contraste ou de leitura.",
        "Use a câmara do telemóvel para ler a pré-visualização no ecrã e confirme o link ou o conteúdo.",
        "Imprima uma amostra no tamanho final e teste-a com a iluminação habitual. Se falhar, aumente o código, use cores mais escuras ou retire os efeitos decorativos.",
      ],
    },
    "buy-pack": {
      title: "Comprar um pacote de códigos",
      summary: "Adicione à sua conta créditos para códigos permanentes com um só pagamento.",
      steps: [
        "Abra Pacotes e escolha o pacote de 10 ou de 50 códigos.",
        "Leia o preço e os termos, aceite o consentimento para a entrega imediata e carregue no botão de compra.",
        "Conclua o pagamento. Inicie sessão com o email usado para pagar e veja os créditos em Os meus códigos. Não expiram.",
      ],
    },
    "use-credits": {
      title: "Criar um código com créditos",
      summary: "Use um crédito em vez de pagar por mais um código.",
      steps: [
        "Inicie sessão com o email associado aos seus créditos disponíveis.",
        "Em Os meus códigos, escolha Novo código, depois Um código, e preencha os campos.",
        "Escolha Usar 1 crédito em vez do botão de pagamento. Descarregue o código final e faça a gestão em Os meus códigos.",
      ],
    },
    "bulk-csv": {
      title: "Criar códigos em série a partir de CSV",
      summary: "Crie vários códigos permanentes para sites com os créditos da conta.",
      steps: [
        "Inicie sessão e escolha Novo código, depois Vários códigos de uma vez em Os meus códigos.",
        "Carregue um CSV com uma coluna url ou link e uma coluna name opcional, até 1000 linhas, ou cole um link por linha. Todos os links têm de ser HTTPS.",
        "Reveja a lista verificada, corrija as linhas assinaladas e crie os códigos com um crédito por linha. Escolha Transferir tudo para obter o ZIP com imagens SVG e PNG, a folha de cálculo dos links e um relatório PDF.",
      ],
    },
    "find-codes": {
      title: "Encontrar um código no painel",
      summary: "Pesquise e filtre rapidamente códigos permanentes, incluindo os arquivados.",
      steps: [
        "Inicie sessão e abra Os meus códigos. No telemóvel, toque no ícone de pesquisa.",
        "Introduza um nome, código curto ou destino no campo de pesquisa. Os resultados atualizam-se enquanto escreve.",
        "Filtre por pasta, etiqueta ou estado; escolha Limpar para voltar à lista completa. Se precisar, expanda Arquivados.",
      ],
    },
    "organize-codes": {
      title: "Organizar códigos com pastas e etiquetas",
      summary: "Agrupe códigos sem afetar os links impressos.",
      steps: [
        "Abra Os meus códigos, depois o botão redondo da conta e Pastas e etiquetas.",
        "Escolha uma nova pasta ou etiqueta. Abra uma etiqueta para lhe mudar o nome ou eliminá-la.",
        "Abra o código, depois o menu de três pontos e a opção de pasta e etiquetas. Selecione no máximo uma pasta e as etiquetas pretendidas e guarde. Eliminar uma etiqueta não elimina os códigos.",
      ],
    },
    "archive-code": {
      title: "Arquivar ou repor um código",
      summary: "Esconda um código da lista de ativos sem o parar.",
      steps: [
        "Abra o código em Os meus códigos e escolha Arquivar no menu de três pontos.",
        "O código continua a redirecionar. Encontra-o na secção Arquivados ou com o filtro de estado Arquivados.",
        "Escolha Repor nos ativos no menu de três pontos para o devolver à lista ativa.",
      ],
    },
    "export-data": {
      title: "Exportar os seus códigos e dados",
      summary: "Guarde a sua própria cópia de links curtos, destinos e encomendas.",
      steps: [
        "Inicie sessão e abra o menu redondo da conta em Os meus códigos, depois Descarregar tudo.",
        "Escolha Códigos, CSV para uma folha de cálculo ou Códigos e encomendas, JSON para códigos e encomendas.",
        "Escolha o ZIP com todas as imagens se também quiser as imagens e a folha de cálculo dos links.",
      ],
    },
    receipts: {
      title: "Obter um recibo ou uma fatura com IVA",
      summary: "Encontre e imprima o recibo de uma compra.",
      steps: [
        "No pagamento, indique a empresa e o número de IVA, se aplicável.",
        "Inicie sessão com o e-mail usado no pagamento e escolha os recibos no menu redondo da conta.",
        "Abra a compra correspondente e escolha Guardar como PDF. Para uma compra vendida pela Link, abra a fatura da Link.",
      ],
    },
    "scan-statistics": {
      title: "Ver ou desativar as estatísticas de leituras",
      summary: "Veja as leituras diárias ou desative a contagem num código.",
      steps: [
        "Em Os meus códigos, abra um código permanente e escolha as estatísticas de leituras.",
        "Escolha o período e veja as contagens por dia, país, dispositivo e sistema. Os dias são em UTC.",
        "Abra o menu de três pontos e escolha Deixar de contar leituras; confirme para deixar de contar novas leituras sem parar o código. Escolha Voltar a contar leituras para retomar a contagem. Faça a gestão dos emails semanais no mesmo menu.",
      ],
    },
    "manage-subscription": {
      title: "Gerir ou cancelar uma subscrição",
      summary: "Altere o seu plano Business ou Agency sem perder os seus códigos.",
      steps: [
        "Inicie sessão e abra o menu redondo da conta em Os meus códigos para encontrar o seu plano.",
        "Escolha o seu plano neste menu para o abrir. Aí pode mudar de plano ou de cartão, ou cancelar e confirmar.",
        "Se cancelar, as ferramentas do plano continuam disponíveis até ao fim do período pago. Os seus códigos e os créditos não usados continuam a ser seus.",
      ],
    },
    "report-abuse": {
      title: "Como denunciar um código QR inseguro",
      summary: "Avise-nos se um dos nossos códigos levar a conteúdo nocivo.",
      steps: [
        "Abra Denunciar um código QR no rodapé do site. Introduza o link curto impresso por baixo do código.",
        "Escolha o motivo e, se quiser, descreva o que aconteceu e deixe um email para receber resposta.",
        "Escolha Enviar denúncia. Uma pessoa analisa as denúncias no prazo de 24 horas. Se introduziu credenciais no site nocivo, altere a palavra-passe; se introduziu dados de pagamento, contacte o seu banco.",
      ],
    },
  },
};
export default copy;
