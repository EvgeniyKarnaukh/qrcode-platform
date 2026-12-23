const pt = {
  promiseTitle: "O seu código QR nunca deixará de funcionar. Mesmo que deixe de nos pagar.",
  promiseText:
    "Outros geradores desligam os códigos quando a subscrição termina, depois de a ementa ou a caixa já estarem impressas. Nós não. Um código pago só deixa de funcionar se for usado para fraude, ou se o pagamento for reembolsado ou contestado.",
  rulesTitle: "10 regras que nos comprometemos a cumprir",
  rulesLead:
    "Não existe uma norma comum para empresas de códigos QR, por isso escrevemos a nossa. Cada regra mostra com honestidade se já está em vigor.",
  readAll: "Ler todas as regras",
  seePrices: "Ver preços: pague uma vez, desde 29 €",
  status: { live: "Em vigor", partly: "Parcialmente em vigor", "with-plans": "Desde o primeiro dia dos planos", building: "Em curso" },
  page: {
    metaTitle: "As 10 regras para códigos QR honestos | Lifetime QR Code",
    metaDescription:
      "Dez regras públicas que seguimos, cada uma com o seu estado real: códigos que nunca se desligam, sem testes escondidos, dados exportáveis, apoio humano.",
    eyebrow: "O nosso código de conduta, versão 1.0",
    title: "10 regras para códigos QR honestos",
    lead: "Não existe uma norma comum para empresas de códigos QR. Por isso escrevemos as nossas próprias regras e tornámo-las públicas. Cada regra diz com honestidade se já está em vigor e o que ainda falta.",
    summary: "Hoje, {live} de 10 regras estão totalmente em vigor.",
    updated: "Última atualização: {date}.",
    nowLabel: "Já em vigor",
    nextLabel: "Ainda por fazer",
    whyTitle: "Porque publicamos isto",
    whyText:
      "Muitos serviços de códigos QR desligam os códigos quando a subscrição termina, depois de a ementa ou a caixa já estarem impressas. Uma regra que pode verificar vale mais do que um slogan. Quando as 10 regras estiverem em vigor, vamos publicá-las como uma norma aberta que qualquer empresa pode assinar.",
    checkTitle: "Cobre-nos a promessa",
    checkText: "Se vir que quebrámos uma regra, escreva-nos. Uma pessoa lê todas as mensagens.",
    support: "Contactar o apoio",
    export: "Exportar os meus dados",
    navPricing: "Preços",
    navGenerator: "Gerador gratuito",
    navMyCodes: "Os meus códigos",
    continuity: {
      title: "Se um dia fecharmos: o nosso plano de passagem",
      lead: "Queremos manter este serviço durante décadas. Mas uma promessa sobre códigos impressos também tem de cobrir o pior cenário, por isso eis o que faremos, por esta ordem.",
      steps: [
        "Avisamos todos os clientes por email e neste site pelo menos 12 meses antes de parar. Durante todo esse tempo, cada código pago continua a redirecionar para o seu último link.",
        "Pode descarregar em qualquer altura todos os códigos e os respetivos links em CSV ou JSON, por isso tem sempre um registo completo.",
        "Os links curtos funcionam num domínio próprio, ltqr.net, e na rede da Cloudflare, separados deste site e da sua base de dados. Os códigos com link continuam a redirecionar mesmo quando este site está em baixo; os códigos que abrem uma página alojada (um cartão de contacto, os dados do Wi-Fi, um texto) ainda precisam deste site.",
        "Entregamos o domínio dos links curtos e a lista de redirecionamentos a uma empresa ou organização que se comprometa por escrito a manter todos os códigos pagos a funcionar, e indicamos o seu nome no nosso aviso.",
        "Se ninguém assumir o serviço, deixamos cada código pago com link num redirecionamento fixo e pré-pago para o seu último link enquanto o domínio estiver pago, e transformamos cada página alojada numa página estática servida da mesma forma.",
      ],
      status: "Ainda por fazer: pagar o domínio dos links curtos com 10 anos de antecedência. Atualizaremos esta página quando estiver feito.",
    },
  },
  rules: {
    neverOff: {
      title: "Um código impresso nunca se desliga",
      text: "Mesmo que deixe de pagar. Depois de um plano terminar, o código continua a abrir o seu último link.",
      now: "Está escrito nas nossas regras e é testado em cada alteração. Só uma fraude, um reembolso ou uma contestação do pagamento desativa um código pago.",
      next: "",
    },
    noHiddenTrials: {
      title: "Sem períodos de teste escondidos",
      text: "Vê o preço antes de criar um código. Nada passa a plano pago sem o seu sim.",
      now: "Todos os preços são mostrados antes de criar um código, e um código permanente é um pagamento único.",
      next: "",
    },
    renewalReminder: {
      title: "Um lembrete antes de cada renovação",
      text: "Um email antes de cada cobrança, também para empresas.",
      now: "Os planos Business e Agency já estão à venda. Um email de lembrete é enviado alguns dias antes de cada renovação, mensal ou anual.",
      next: "",
    },
    easyCancel: {
      title: "Cancele em dois cliques",
      text: "Sem telefonemas, sem uma série de ofertas para que fique.",
      now: "Em Os meus códigos, \"Gerir ou cancelar\" abre a página de faturação, onde cancela em dois cliques. Sem telefonemas, sem ofertas de retenção, e os seus códigos continuam a funcionar.",
      next: "",
    },
    yourCodes: {
      title: "Os seus códigos pertencem-lhe",
      text: "Use o seu próprio domínio e exporte todos os códigos e links em CSV ou JSON.",
      now: "Descarregue todos os códigos, links e encomendas em CSV ou JSON em Os meus códigos, em qualquer altura, gratuitamente. Com o Business e o Agency, os seus códigos também podem ter o seu próprio domínio. Continua a funcionar depois de o plano terminar, enquanto mantiver o domínio e o respetivo registo DNS. O endereço ltqr.net de cada código funciona sempre.",
      next: "",
    },
    outliveUs: {
      title: "Os códigos sobrevivem à empresa",
      text: "Domínios dos links curtos pagos com anos de antecedência e um plano escrito para entregar os redirecionamentos se um dia fecharmos.",
      now: "Os links curtos funcionam num domínio e numa rede próprios, separados deste site, e o nosso plano de passagem escrito está publicado abaixo.",
      next: "Pagar antecipadamente 10 anos do domínio dos links curtos.",
    },
    phishing: {
      title: "Proteção contra phishing",
      text: "Links verificados em listas de sites nocivos e uma resposta a cada denúncia no prazo de 24 horas.",
      now: "Cada link aberto por um código é verificado na lista de sites nocivos da Google quando é definido e de novo todos os dias. Os códigos dinâmicos só abrem links https, cada página alojada tem um link de denúncia e uma pessoa verifica cada denúncia no prazo de 24 horas.",
      next: "",
    },
    minimalData: {
      title: "O mínimo de dados sobre as leituras",
      text: "Registamos apenas a hora, o país e o dispositivo de uma leitura. Sem endereços IP, sem cookies para quem lê o código.",
      now: "Uma leitura envia-nos apenas a hora, o país e o tipo de navegador. Sem endereços IP, sem cookies para quem lê o código. Pode desativar a contagem de leituras em qualquer código.",
      next: "",
    },
    correctCodes: {
      title: "Códigos tecnicamente corretos",
      text: "Feitos segundo a norma ISO/IEC 18004, com forte correção de erros e verificação do contraste antes de descarregar.",
      now: "Os códigos seguem a norma ISO/IEC 18004 com nível de correção de erros Q e margem branca completa. O gerador avisa quando o contraste é fraco e verifica se um código personalizado continua legível. Uma ferramenta gratuita cria códigos GS1 Digital Link para produtos.",
      next: "",
    },
    humanSupport: {
      title: "Apoio dado por uma pessoa",
      text: "Uma pessoa real responde no prazo de 2 dias úteis.",
      now: "Escreva ao apoio e uma pessoa responde no prazo de 2 dias úteis.",
      next: "",
    },
  },
};

export default pt;
