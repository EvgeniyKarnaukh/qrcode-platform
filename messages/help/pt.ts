const copy = {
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
        "Abra o código. Escolha Alterar link, introduza o novo endereço HTTPS e carregue em Guardar.",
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
        "Em Os meus códigos escolha Novo código permanente e preencha os campos do conteúdo.",
        "Escolha Usar 1 crédito em vez do botão de pagamento. Descarregue o código final e faça a gestão em Os meus códigos.",
      ],
    },
    "bulk-csv": {
      title: "Criar códigos em série a partir de CSV",
      summary: "Crie vários códigos permanentes para sites com os créditos da conta.",
      steps: [
        "Inicie sessão e escolha Criar em série em Os meus códigos.",
        "Carregue um CSV com uma coluna url ou link e uma coluna name opcional, até 1000 linhas, ou cole um link por linha. Todos os links têm de ser HTTPS. Abra Formato do ficheiro para consultar as instruções ou descarregue Exemplo CSV.",
        "Confirme que tem um crédito por linha e escolha Criar códigos. Corrija as linhas assinaladas e envie de novo. Descarregue o ZIP com as imagens SVG e PNG, a folha de cálculo dos links e um relatório em PDF.",
      ],
    },
    "find-codes": {
      title: "Encontrar um código no painel",
      summary: "Pesquise e filtre rapidamente códigos permanentes, incluindo os arquivados.",
      steps: [
        "Inicie sessão, abra Os meus códigos e depois Pesquisa e filtros.",
        "Introduza um nome, um código curto ou um destino em Pesquisar códigos. Os resultados atualizam-se enquanto escreve.",
        "Filtre por pasta, etiqueta ou estado; escolha Limpar para voltar à lista completa. Se precisar, expanda Arquivados.",
      ],
    },
    "organize-codes": {
      title: "Organizar códigos com pastas e etiquetas",
      summary: "Agrupe códigos sem afetar os links impressos.",
      steps: [
        "Abra Os meus códigos e expanda Gerir pastas e etiquetas.",
        "Crie uma pasta ou etiqueta. Use Mudar o nome ou Eliminar para gerir as que já existem.",
        "Abra o código, escolha Pasta e etiquetas, selecione no máximo uma pasta e as etiquetas que quiser e depois Guardar. Eliminar uma pasta ou etiqueta não elimina os códigos.",
      ],
    },
    "archive-code": {
      title: "Arquivar ou repor um código",
      summary: "Esconda um código da lista de ativos sem o parar.",
      steps: [
        "Encontre e abra o código em Os meus códigos e escolha Arquivar.",
        "O código continua a redirecionar. Encontra-o na secção Arquivados ou com o filtro de estado Arquivados.",
        "Escolha Repor nos ativos para o devolver à lista de ativos.",
      ],
    },
    "export-data": {
      title: "Exportar os seus códigos e dados",
      summary: "Guarde a sua própria cópia de links curtos, destinos e encomendas.",
      steps: [
        "Inicie sessão, abra Os meus códigos e expanda Os seus dados.",
        "Escolha Códigos, CSV para uma folha de cálculo ou Códigos e encomendas, JSON para códigos e encomendas.",
        "Use Descarregar tudo acima dos códigos se também quiser as imagens e a folha de cálculo dos links em ZIP.",
      ],
    },
    receipts: {
      title: "Obter um recibo ou uma fatura com IVA",
      summary: "Encontre e imprima o recibo de uma compra.",
      steps: [
        "No pagamento, indique a empresa e o número de IVA, se aplicável.",
        "Inicie sessão com o email usado para pagar e escolha Recibos em Os meus códigos.",
        "Carregue em Abrir na compra correspondente e depois em Imprimir ou guardar em PDF.",
      ],
    },
    "scan-statistics": {
      title: "Ver ou desativar as estatísticas de leituras",
      summary: "Veja as leituras diárias ou desative a contagem num código.",
      steps: [
        "Em Os meus códigos, encontre um código permanente e abra Leituras.",
        "Escolha o período e veja as contagens por dia, país, dispositivo e sistema. Os dias são em UTC.",
        "Escolha Desativar contagem para deixar de contar novas leituras sem parar o código. Use Ativar contagem para retomar; na mesma página pode gerir os emails semanais.",
      ],
    },
    "manage-subscription": {
      title: "Gerir ou cancelar uma subscrição",
      summary: "Altere o seu plano Business ou Agency sem perder os seus códigos.",
      steps: [
        "Inicie sessão e encontre o seu plano em Os meus códigos.",
        "Escolha Gerir junto ao seu plano para abrir o portal de faturação. Reveja a alteração ou o cancelamento e confirme aí.",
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
