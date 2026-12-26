const copy = {
  title: "Perguntas frequentes",
  lead: "Respostas diretas sobre códigos QR gratuitos e permanentes, preços, privacidade e o que acontece depois de imprimir.",
  faqLink: "Perguntas frequentes",
  helpLink: "Centro de ajuda",
  allQuestions: "Ler todas as perguntas",
  moreHelp: "Ainda precisa de ajuda?",
  guides: "Guias passo a passo",
  promise: "A nossa promessa",
  refund: "Política de reembolso",
  privacy: "Política de privacidade",
  pricing: "Preços",
  support: "Contactar o apoio",
  "managedItems": [
    {
      "q": "Porque é que o meu pagamento indica Link?",
      "a": "Os pagamentos com cartão neste site passam pela Link, um serviço da Stripe que atua como vendedor. A Link aplica o imposto do seu país e envia-lhe o recibo e a fatura por email. No extrato do cartão aparece LINK.COM*. O código, o apoio ao cliente e a nossa promessa vitalícia continuam a ser da nossa responsabilidade."
    },
    {
      "q": "Posso pagar com cartão a partir de qualquer país?",
      "a": "De quase todos. A Stripe não aceita estes pagamentos a partir da China, de Cuba, do Irão, do Kosovo, da Coreia do Norte, da Rússia, da Síria, da ilha de Ascensão nem de Tristão da Cunha. No pagamento, o preço pode aparecer na sua moeda."
    }
  ],
  groups: {
    promise: {
      title: "Os códigos e a nossa promessa",
      items: [
        {
          q: "O código QR gratuito é mesmo gratuito?",
          a: "Sim. O gerador estático não exige conta, não tem marca de água nem limite de descargas. O conteúdo fica guardado no próprio código, não no nosso serviço.",
        },
        {
          q: "O que significa «para sempre»?",
          a: "Um código permanente não tem prazo de validade nem custo de renovação. Continua a abrir o seu último destino mesmo que uma subscrição termine ou que o arquive. Só um abuso, um reembolso ou uma contestação do pagamento o podem parar.",
        },
        {
          q: "Porque posso confiar nesta promessa?",
          a: "Os códigos com link usam ltqr.net na Cloudflare, separado do site e da base de dados. Publicamos a promessa nos nossos termos e testamos as regras de redirecionamento em cada alteração. As páginas de conteúdo alojadas continuam a precisar do nosso site para mostrar o conteúdo.",
        },
        {
          q: "O que acontece se Lifetime QR Code fechar?",
          a: "O nosso plano de passagem publicado prevê um pré-aviso de pelo menos 12 meses, redirecionamentos ativos durante esse tempo e a entrega de ltqr.net e dos redirecionamentos a uma entidade que se comprometa a mantê-los a funcionar. Se ninguém assumir, o plano prevê redirecionamentos fixos pré-pagos e páginas alojadas estáticas enquanto o domínio estiver pago. O pagamento antecipado do domínio por dez anos ainda está por fazer.",
        },
        {
          q: "Qual é a diferença entre códigos estáticos e permanentes?",
          a: "Um código estático guarda diretamente o conteúdo e não pode ser alterado depois de impresso. Um código permanente contém o nosso link curto: pode alterar o que ele abre sem substituir a imagem impressa.",
        },
        {
          q: "Posso converter um código estático já impresso num editável?",
          a: "Não. Um código estático já contém o seu destino ou conteúdo. Crie um código permanente e imprima a nova imagem.",
        },
      ],
    },
    payments: {
      title: "Pagamentos e planos",
      items: [
        {
          q: "Quanto custa um código permanente?",
          a: "Um código custa 29 € uma única vez, IVA incluído. O código não tem mensalidade. Os pacotes de 10 e de 50 custam 199 € e 690 €, respetivamente, IVA incluído.",
        },
        {
          q: "Como funcionam os pacotes?",
          a: "Um pacote adiciona créditos à sua conta. Um crédito cria um código permanente. Use os créditos um a um ou em série; nunca expiram.",
        },
        {
          q: "Preciso de uma subscrição?",
          a: "Não. Pode comprar códigos permanentes ou pacotes sem um plano. Business e Agency são subscrições opcionais com ferramentas adicionais e créditos para códigos permanentes incluídos; consulte Preços para ver as funções e os limites atuais.",
        },
        {
          q: "E se eu cancelar um plano Business ou Agency?",
          a: "O plano termina no fim do período pago. Só param as ferramentas do plano; os códigos que criou continuam a funcionar e podem ser editados. Os créditos não usados continuam a ser seus.",
        },
        {
          q: "Posso pedir um reembolso?",
          a: "Se uma falha do nosso lado parar o seu código e não a conseguirmos resolver no prazo de cinco dias úteis após o seu aviso, reembolsamos o valor total. Um código já entregue não é reembolsado por mudança de ideias; os consumidores podem exercer a livre resolução quanto aos créditos não usados de um pacote no prazo de 14 dias. As subscrições têm regras próprias. Consulte a política de reembolso para ver os detalhes e os seus direitos legais.",
        },
        {
          q: "Posso obter uma fatura com IVA?",
          a: "Sim. Se aplicável, indique o nome da empresa e o número de IVA no pagamento. Depois de pagar, abra o menu da conta em Os meus códigos e escolha Recibos para imprimir o recibo ou guardá-lo em PDF.",
        },
      ],
    },
    usage: {
      title: "Usar os seus códigos",
      items: [
        {
          q: "Como altero o destino depois de imprimir?",
          a: "Inicie sessão com o email usado na compra. Em Os meus códigos abra o código e escolha Editar, introduza um endereço HTTPS seguro e guarde. A atualização demora cerca de um minuto a chegar à rede; o código impresso continua o mesmo.",
        },
        {
          q: "Posso contar as leituras?",
          a: "Os códigos permanentes mostram o número de leituras por dia, país e dispositivo, sem contagem de visitantes únicos. Veja-as em Os meus códigos. Pode desativar a contagem em cada código sem parar o código.",
        },
        {
          q: "Que dados guardam sobre quem lê os códigos?",
          a: "Guardamos contagens diárias agregadas por país e por dispositivo ou sistema operativo, não endereços IP individuais nem cookies de rastreio. Os bots e as pré-visualizações de links são excluídos. Consulte a política de privacidade.",
        },
        {
          q: "Posso exportar os meus códigos e links?",
          a: "Sim. Em Os meus códigos, a opção Transferir tudo no menu da conta permite exportar em CSV e JSON; o JSON inclui também as encomendas. No painel pode ainda descarregar um ZIP com as imagens dos códigos e uma folha de cálculo com os links.",
        },
        {
          q: "O que acontece se arquivar um código?",
          a: "Arquivar apenas o esconde da lista de ativos. O código continua a funcionar. Encontra os códigos arquivados em Os meus códigos e pode repô-los nos ativos.",
        },
        {
          q: "Como denuncio um código QR nocivo?",
          a: "Use Denunciar um código QR no rodapé e introduza o link curto. Uma pessoa verifica cada denúncia no prazo de 24 horas; um código que se confirme perigoso é colocado em pausa.",
        },
      ],
    },
  },
};
export default copy;
