const messages = {
  "title": "Ligações",
  "intro": "Os pedidos e as marcações chegam às ferramentas que já usa.",
  "calendar": "Calendário",
  "crm": "CRM",
  "on": "Ligado",
  "paused": "Em pausa",
  "broken": "A verificar",
  "inPlans": "As ligações fazem parte de Business e Agency.",
  "seePrices": "Ver preços",
  "book": {
    "other": "Outra página de marcações",
    "otherHint": "Cole um link: Calendly, Booksy e outros",
    "label": "Marcar hora",
    "link": "Link de marcação",
    "where": "Define-se em cada página: abra a página e ative o botão de marcação."
  },
  "hook": {
    "title": "Outro CRM",
    "hint": "Através do Zapier ou Make",
    "address": "Endereço do webhook",
    "make1": "No Make, crie um cenário e adicione \"Webhooks\", \"Custom webhook\".",
    "zapier1": "No Zapier, crie um Zap que comece com \"Webhooks by Zapier\", \"Catch Hook\".",
    "step2": "Copie o endereço que lá aparece e cole-o acima.",
    "step3": "Envie um pedido de teste e escolha o seu CRM como passo seguinte.",
    "cost": "O Zapier exige um plano pago para isto. O Make tem um gratuito."
  },
  "test": {
    "button": "Enviar pedido de teste",
    "ok": "Chegou.",
    "failed": "Não chegou. Verifique o endereço."
  },
  "secret": {
    "title": "Chave de assinatura",
    "text": "Para programadores: prova que o pedido vem de nós.",
    "show": "Mostrar"
  },
  "error": {
    "address": "Cole um endereço completo que comece por https://",
    "blocked": "Não podemos usar este endereço."
  },
  "last": "Último pedido: {time}",
  "save": "Guardar",
  "disconnect": {
    "button": "Desligar",
    "title": "Desligar {service}?",
    "text": "Os novos pedidos deixam de ir para lá. Continuam a chegar aqui e por e-mail."
  },
  "mail": {
    "subject": "{service} não aceita os seus pedidos",
    "text": "Nenhum pedido se perdeu: estão todos na sua conta. Abra Ligações e verifique esta.",
    "button": "Abrir Ligações"
  },
  "direct": {
    "connect": "Ligar {service}",
    "continue": "Continuar com {service}",
    "notNow": "Agora não",
    "willAsk": "{service} vai pedir-lhe que inicie sessão e autorize.",
    "ask1": "Cada pedido torna-se um contacto ou potencial cliente",
    "ask1Hint": "Com a mensagem como nota",
    "ask2": "Nunca eliminamos nem substituímos nada",
    "ask2Hint": "Primeiro procuramos um contacto existente pelo e-mail",
    "ask3": "Pode desligar em qualquer altura",
    "ask3Hint": "Os contactos já criados ficam em {service}",
    "connected": "Ligado",
    "auto": "Cada novo pedido segue automaticamente para {service}.",
    "toName": "Nome do contacto",
    "toNote": "Nota",
    "pageName": "Nome da página",
    "toSource": "Origem",
    "testMade": "Adicionámos um contacto de teste \"{name}\". Pode eliminá-lo em {service}.",
    "handedOver": "Entregue"
  },
  "reason": {
    "denied": "O acesso não foi autorizado. Nada mudou.",
    "expired": "Demorou demasiado. Ligue novamente.",
    "signInAgain": "{service} já não aceita o nosso acesso. Ligue novamente.",
    "noAnswer": "{service} não respondeu. Vamos tentar novamente.",
    "rejected": "{service} não aceitou este pedido. Verifique lá os campos obrigatórios."
  },
  "salesforce": {
    "id": "ID da organização Salesforce",
    "step1": "No Salesforce, abra Setup, Company Information, e copie o Organization ID.",
    "step2": "Ative o Web-to-Lead e deixe a verificação reCAPTCHA desligada.",
    "note": "Desta forma o Salesforce aceita até 500 potenciais clientes por dia e não confirma cada um.",
    "testSent": "Enviámos um potencial cliente de teste chamado «{name}». O Salesforce não o confirma, por isso procure-o entre os seus potenciais clientes.",
    "repeats": "O Salesforce cria um novo potencial cliente para cada pedido. As regras de duplicados do próprio Salesforce decidem o que acontece às repetições."
  }
};
export default messages;
