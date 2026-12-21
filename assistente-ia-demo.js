/* Assistente IA de exemplo para demonstração — Tá ConferidoPro.
   Modelo visual e de uso do Assistente IA na demonstração, somente com informações do modelo:
   respostas de exemplo por foco e lembrete simulado salvo só neste aparelho.
   "Executar (modelo)" numa ação move só a pendência do modelo neste aparelho
   (conclui alerta/tarefa ou muda a etapa do lead/cliente de exemplo) e, quando
   houver texto final, copia esse texto e mostra o botão de abrir o WhatsApp
   de exemplo — nunca envia nada sozinho nem altera dados reais.
   A configuração de cada produto vem de window.TCP_IA_DEMO (index.html). */
(function () {
  "use strict";
  var cfg = window.TCP_IA_DEMO;
  if (!cfg || !cfg.focos || !cfg.focos.length) return;
  var CHAVE = "tcp-ia-demo-" + (cfg.slug || "demo") + "-lembretes";
  var CHAVE_PEND = "tcp-ia-demo-" + (cfg.slug || "demo") + "-pendencias-modelo";
  /* Pendência do modelo de cada ação (por produto/foco/ordem da ação):
     tipo, nome de exemplo, etapa de -> para, alerta tratado e texto final.
     Tudo fictício: nenhum cliente, valor ou número real é usado ou alterado. */
  var EFEITOS = {
    "gestao-essencial": {
      resumo: [
        { tipo: "Tarefa", pendencia: "Horário de amanhã sem confirmação (exemplo)", de: "A confirmar", para: "Confirmação preparada", alerta: 1,
          mensagem: "Olá! Tudo bem? Confirmando seu horário de amanhã aqui. Consegue vir? Se precisar remarcar, me chama por aqui. Obrigado!" },
        { tipo: "Cliente", pendencia: "Fiado mais antigo — Maria (exemplo), R$ 180,00", de: "A cobrar", para: "Cobrança preparada",
          mensagem: "Olá, Maria! Tudo bem? Passando para lembrar do valor de R$ 180,00 que ficou em aberto aqui. Consegue acertar hoje no Pix? Qualquer dúvida me chama. Obrigado!" }
      ],
      agenda: [
        { tipo: "Cliente", pendencia: "Cliente da lista de espera (exemplo)", de: "Aguardando horário", para: "Horário oferecido",
          mensagem: "Olá! Tudo bem? Abriu um horário hoje à tarde aqui. Quer aproveitar? Me confirma por aqui que já deixo reservado para você." },
        { tipo: "Tarefa", pendencia: "Preferência de horário dos clientes (exemplo)", de: "Pendente", para: "Concluído no modelo" }
      ],
      caixa: [
        { tipo: "Tarefa", pendencia: "Limite de fiado por cliente (exemplo)", de: "Pendente", para: "Concluído no modelo" },
        { tipo: "Tarefa", pendencia: "Fechamento do caixa do dia — Pix e cartão (exemplo)", de: "Pendente", para: "Concluído no modelo" }
      ],
      cobranca: [
        { tipo: "Cliente", pendencia: "Fiado vencido há mais de 15 dias — Maria (exemplo)", de: "A cobrar", para: "Cobrança preparada", alerta: 0 }
      ]
    },
    "gestao-pro": {
      resumo: [
        { tipo: "Cliente", pendencia: "Título vencido de maior valor (exemplo), R$ 1.250,00", de: "A cobrar", para: "Cobrança preparada",
          mensagem: "Olá! Tudo bem? O título de R$ 1.250,00 venceu e ainda consta em aberto aqui. Consegue regularizar hoje? Se já pagou, me manda o comprovante que baixo na hora. Obrigado!" },
        { tipo: "Tarefa", pendencia: "Conta a pagar de amanhã (exemplo)", de: "A programar", para: "Programada no modelo", alerta: 1 }
      ],
      contas: [
        { tipo: "Cliente", pendencia: "2 recebimentos grandes da semana (exemplo)", de: "A cobrar", para: "Cobrança preparada",
          mensagem: "Olá! Tudo bem? Passando para confirmar o recebimento previsto para esta semana. Consegue me confirmar a data? Assim organizo o caixa aqui. Obrigado!" },
        { tipo: "Tarefa", pendencia: "Gastos não urgentes da semana (exemplo)", de: "Pendente", para: "Concluído no modelo" }
      ],
      conciliacao: [
        { tipo: "Alerta", pendencia: "2 lançamentos do extrato sem par, R$ 610,00 (exemplo)", de: "Não conciliado", para: "Conciliado no modelo", alerta: 0 },
        { tipo: "Tarefa", pendencia: "Importar o OFX novo no fim da semana (exemplo)", de: "Pendente", para: "Agendado no modelo" }
      ],
      cobranca: [
        { tipo: "Cliente", pendencia: "Título vencido há mais de 10 dias (exemplo)", de: "A cobrar", para: "Cobrança preparada", alerta: 0 }
      ]
    },
    "imobpro-imobiliaria": {
      resumo: [
        { tipo: "Lead", pendencia: "Lead novo do apartamento (exemplo)", de: "Novo", para: "Em contato (rodízio)" },
        { tipo: "Cliente", pendencia: "Aluguel vencido há 5 dias (exemplo)", de: "A cobrar", para: "Cobrança preparada", alerta: 1,
          mensagem: "Olá! Tudo bem? O aluguel deste mês ainda consta em aberto aqui na imobiliária. Consegue regularizar hoje? Se já pagou, me manda o comprovante que baixo na hora. Obrigado!" }
      ],
      leads: [
        { tipo: "Lead", pendencia: "Lead parado há mais de 14 dias (exemplo)", de: "Visita (parado)", para: "Retomada preparada",
          mensagem: "Olá! Tudo bem? Chegou um imóvel novo que combina com o que você procurava. Quer que eu te mande as fotos e a gente marque uma visita?" },
        { tipo: "Lead", pendencia: "Lead sem resposta após 3 tentativas (exemplo)", de: "Em contato", para: "Perdido" }
      ],
      locacoes: [
        { tipo: "Cliente", pendencia: "Contrato de locação perto do vencimento (exemplo)", de: "A renovar", para: "Renovação preparada", alerta: 0,
          mensagem: "Olá! Tudo bem? Seu contrato de locação está perto do vencimento. Podemos conversar sobre a renovação? Me chama por aqui que alinhamos os próximos passos." },
        { tipo: "Tarefa", pendencia: "Preço e fotos dos imóveis parados há mais de 60 dias (exemplo)", de: "Pendente", para: "Concluído no modelo" }
      ],
      cobranca: [
        { tipo: "Cliente", pendencia: "Aluguel vencido há 5 dias (exemplo)", de: "A cobrar", para: "Cobrança preparada", alerta: 0 }
      ]
    }
  };
  var focoAtual = cfg.focos[0].id;

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function lerLembretes() {
    try {
      var v = JSON.parse(localStorage.getItem(CHAVE) || "[]");
      return Array.isArray(v) ? v : [];
    } catch (e) { return []; }
  }
  function salvarLembretes(lista) {
    try { localStorage.setItem(CHAVE, JSON.stringify(lista)); } catch (e) {}
  }
  function fmtData(d) {
    function p(n) { return (n < 10 ? "0" : "") + n; }
    return p(d.getDate()) + "/" + p(d.getMonth() + 1) + "/" + d.getFullYear() +
      " às " + p(d.getHours()) + ":" + p(d.getMinutes());
  }
  function semAcento(s) {
    return s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  }
  /* Entende: hoje, amanhã, depois de amanhã, daqui a X dias/semanas,
     data dd/mm[/aaaa], dia da semana e hora (9h, 9:30, 14h30). */
  function interpretar(texto) {
    var t = semAcento(texto);
    var agora = new Date();
    var data = null;
    var m;
    if (/depois de amanha/.test(t)) { data = new Date(agora); data.setDate(data.getDate() + 2); }
    else if (/\bamanha\b/.test(t)) { data = new Date(agora); data.setDate(data.getDate() + 1); }
    else if (/\bhoje\b/.test(t)) { data = new Date(agora); }
    else if ((m = t.match(/daqui a (\d+)\s*(dia|dias|semana|semanas)/))) {
      data = new Date(agora);
      data.setDate(data.getDate() + parseInt(m[1], 10) * (m[2].indexOf("semana") === 0 ? 7 : 1));
    } else if ((m = t.match(/\b(\d{1,2})\/(\d{1,2})(?:\/(\d{2,4}))?\b/))) {
      var ano = m[3] ? parseInt(m[3], 10) : agora.getFullYear();
      if (ano < 100) ano += 2000;
      data = new Date(ano, parseInt(m[2], 10) - 1, parseInt(m[1], 10));
      if (!m[3] && data < new Date(agora.getFullYear(), agora.getMonth(), agora.getDate()))
        data.setFullYear(ano + 1);
    } else {
      var dias = { domingo: 0, segunda: 1, terca: 2, quarta: 3, quinta: 4, sexta: 5, sabado: 6 };
      for (var nome in dias) {
        if (new RegExp("\\b" + nome + "\\b").test(t)) {
          data = new Date(agora);
          var diff = (dias[nome] - agora.getDay() + 7) % 7;
          data.setDate(data.getDate() + diff);
          break;
        }
      }
    }
    if (!data) { data = new Date(agora); data.setDate(data.getDate() + 1); }
    var hora = 9, minuto = 0;
    if ((m = t.match(/(?:as\s*)?(\d{1,2})(?::|h)(\d{2})?\b/)) && parseInt(m[1], 10) <= 23) {
      hora = parseInt(m[1], 10);
      minuto = m[2] ? parseInt(m[2], 10) : 0;
    }
    data.setHours(hora, minuto, 0, 0);
    if (data <= agora && /\bhoje\b/.test(t)) data.setDate(data.getDate() + 1);
    var titulo = texto.trim()
      .replace(/^(me\s+)?lembra(r)?\s+(de\s+)?/i, "")
      .replace(/^cria(r)?\s+(um\s+)?lembrete\s+(de\s+|para\s+)?/i, "")
      .trim();
    if (!titulo) titulo = texto.trim();
    titulo = titulo.charAt(0).toUpperCase() + titulo.slice(1);
    return { titulo: titulo, quando: data };
  }
  function alertasAgora() {
    var fimHoje = new Date(); fimHoje.setHours(23, 59, 59, 999);
    return lerLembretes().filter(function (l) { return !l.feito && new Date(l.quando) <= fimHoje; }).length;
  }
  /* Executar uma ação no modelo = mover a pendência de exemplo neste aparelho.
     O estado fica em CHAVE_PEND; clicar de novo não duplica nem move outra vez.
     Quem já executou na versão anterior (lembrete com acaoDemo) entra como
     pendência já movida, sem criar nada novo. */
  function chaveAcao(foco, texto) { return foco.id + "|" + texto; }
  function lerPendencias() {
    try {
      var v = JSON.parse(localStorage.getItem(CHAVE_PEND) || "{}");
      return v && typeof v === "object" && !Array.isArray(v) ? v : {};
    } catch (e) { return {}; }
  }
  function salvarPendencias(mapa) {
    try { localStorage.setItem(CHAVE_PEND, JSON.stringify(mapa)); } catch (e) {}
  }
  function efeitoDaAcao(foco, indice, texto) {
    var porProduto = EFEITOS[cfg.slug] || {};
    var listaEfeitos = porProduto[foco.id] || [];
    return listaEfeitos[indice] || {
      tipo: "Tarefa", pendencia: texto, de: "Pendente", para: "Concluído no modelo"
    };
  }
  function mensagemDaAcao(foco, efeito) {
    return efeito.mensagem || foco.cobranca || "";
  }
  function estadoDaAcao(foco, texto) {
    var chave = chaveAcao(foco, texto);
    var mapa = lerPendencias();
    if (mapa[chave]) return mapa[chave];
    var antigo = lerLembretes().filter(function (l) { return l.acaoDemo === chave; })[0];
    return antigo ? { feitoEm: antigo.quando, migrado: true } : null;
  }
  function descricaoFeito(efeito, copiou, tentouCopiar) {
    var texto = "✓ Feito no modelo — pendência movida: " + efeito.de + " → " + efeito.para +
      " (salvo só neste aparelho; nada foi enviado nem alterado em dados reais).";
    if (copiou) texto += " Texto final copiado, com aviso de exemplo, para você conferir.";
    else if (tentouCopiar) texto += " Não consegui copiar o texto final — use o botão \"Copiar texto\" abaixo.";
    return texto;
  }
  function copiarTexto(texto) {
    function reserva() {
      try {
        var area = document.createElement("textarea");
        area.value = texto;
        area.setAttribute("readonly", "");
        area.style.position = "fixed";
        area.style.opacity = "0";
        document.body.appendChild(area);
        area.select();
        var ok = document.execCommand("copy");
        area.remove();
        return ok;
      } catch (e) { return false; }
    }
    if (navigator.clipboard && navigator.clipboard.writeText)
      return navigator.clipboard.writeText(texto).then(function () { return true; })
        .catch(function () { return reserva(); });
    return Promise.resolve(reserva());
  }

  var botao = document.createElement("button");
  botao.type = "button";
  botao.className = "tcp-ia-botao";
  botao.setAttribute("aria-haspopup", "dialog");
  function pintarBotao() {
    var n = alertasAgora();
    botao.innerHTML = '<span class="tcp-ia-spark"><svg class="tcp-ia-spark-svg" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2l1.8 6.2L20 10l-6.2 1.8L12 18l-1.8-6.2L4 10l6.2-1.8L12 2zM19 15l.9 3.1L23 19l-3.1.9L19 23l-.9-3.1L15 19l3.1-.9L19 15zM5 15l.7 2.3L8 18l-2.3.7L5 21l-.7-2.3L2 18l2.3-.7L5 15z"/></svg></span> IA' +
      (n ? ' <span class="tcp-ia-badge" aria-label="' + n + ' alerta(s)">' + n + "</span>" : "");
  }
  pintarBotao();
  document.body.appendChild(botao);

  var fundo = null;
  function fechar() {
    if (fundo) { fundo.remove(); fundo = null; document.removeEventListener("keydown", tecla); }
    pintarBotao();
    botao.focus();
  }
  function tecla(e) { if (e.key === "Escape") fechar(); }

  function cartao(classe, titulo, corpoHtml) {
    return '<section class="tcp-ia-card ' + classe + '"><h4>' + esc(titulo) + "</h4>" + corpoHtml + "</section>";
  }
  function lista(itens) {
    if (!itens || !itens.length) return "";
    return "<ul>" + itens.map(function (i) { return "<li>" + esc(i) + "</li>"; }).join("") + "</ul>";
  }
  function textoFinalHtml(foco, efeito, indice, feito) {
    var mensagem = mensagemDaAcao(foco, efeito);
    if (!mensagem) return "";
    var idTexto = "tcp-ia-texto-final-" + indice;
    var botoes = feito
      ? '<div class="tcp-ia-texto-botoes">' +
        '<button type="button" class="tcp-ia-copiar" data-copiar-texto="' + indice + '">Copiar texto</button>' +
        '<a class="tcp-ia-whatsapp" data-whatsapp-exemplo="' + indice + '" target="_blank" rel="noopener" href="' +
        esc("https://api.whatsapp.com/send?text=" +
          encodeURIComponent("[Demonstração — texto de exemplo] " + mensagem)) +
        '">Abrir WhatsApp (exemplo)</a></div>' +
        '<p class="tcp-ia-texto-nota">O WhatsApp abre com o texto de exemplo, sem número real, ' +
        "para você escolher o contato e conferir — nada é enviado sozinho. " +
        "Copiar também leva o aviso de exemplo junto.</p>"
      : '<p class="tcp-ia-texto-nota">Ao executar, este texto final é copiado e o botão ' +
        "de abrir o WhatsApp (exemplo) aparece aqui.</p>";
    return '<div class="tcp-ia-texto-final"><label class="tcp-ia-label" for="' + idTexto +
      '">Texto final (exemplo) — confira antes de enviar</label>' +
      '<textarea id="' + idTexto + '" rows="3" readonly>' + esc(mensagem) + "</textarea>" +
      botoes + "</div>";
  }
  function acoesHtml(foco) {
    var itens = foco.acoes.map(function (texto, indice) {
      var efeito = efeitoDaAcao(foco, indice, texto);
      var feito = !!estadoDaAcao(foco, texto);
      var botao = feito
        ? '<button type="button" class="tcp-ia-executar feito" data-executar-acao="' + indice +
          '" disabled aria-label="Ação já executada no modelo">✓ Feito</button>'
        : '<button type="button" class="tcp-ia-executar" data-executar-acao="' + indice +
          '" aria-label="Executar no modelo: ' + esc(texto) + '">Executar (modelo)</button>';
      var descricao = feito
        ? '<span class="tcp-ia-acao-feito">' + esc(descricaoFeito(efeito, false, false)) + "</span>"
        : '<span class="tcp-ia-acao-feito" hidden></span>';
      return '<li><span class="tcp-ia-acao-texto">' + esc(texto) + "</span>" + botao + descricao +
        textoFinalHtml(foco, efeito, indice, feito) + "</li>";
    }).join("");
    return '<ul class="tcp-ia-acoes">' + itens + "</ul>" +
      '<p class="tcp-ia-acoes-nota">Na demonstração, executar move só a pendência do modelo ' +
      "neste aparelho (conclui o alerta/tarefa ou muda a etapa do exemplo)" +
      " e copia o texto final, quando houver. Nada é enviado nem alterado em dados reais.</p>";
  }
  function pendenciasHtml(foco) {
    var algumFeito = false;
    var itens = foco.acoes.map(function (texto, indice) {
      var efeito = efeitoDaAcao(foco, indice, texto);
      var feito = !!estadoDaAcao(foco, texto);
      if (feito) algumFeito = true;
      var etapa = feito
        ? '<span class="tcp-ia-etapa de">' + esc(efeito.de) + '</span><span aria-hidden="true"> → </span>' +
          '<span class="tcp-ia-etapa para">✓ ' + esc(efeito.para) + "</span>"
        : '<span class="tcp-ia-etapa de">' + esc(efeito.de) + "</span>";
      return '<li class="' + (feito ? "feito" : "") + '"><span class="tcp-ia-pend-tipo">' +
        esc(efeito.tipo) + '</span><span class="tcp-ia-pend-nome">' + esc(efeito.pendencia) +
        '</span><span class="tcp-ia-pend-etapa">' + etapa + "</span></li>";
    }).join("");
    return '<ul class="tcp-ia-pendencias">' + itens + "</ul>" +
      (algumFeito
        ? '<button type="button" class="tcp-ia-restaurar" id="tcp-ia-restaurar-pendencias">' +
          "Restaurar pendências do exemplo</button>" +
          '<p class="tcp-ia-acoes-nota">Restaurar volta só as pendências do modelo ao início, ' +
          "neste aparelho, para mostrar a demonstração de novo.</p>"
        : "");
  }
  function alertasHtml(foco) {
    if (!foco.alertas || !foco.alertas.length) return "";
    var tratados = {};
    foco.acoes.forEach(function (texto, indice) {
      var efeito = efeitoDaAcao(foco, indice, texto);
      if (typeof efeito.alerta === "number" && estadoDaAcao(foco, texto))
        tratados[efeito.alerta] = true;
    });
    return "<ul>" + foco.alertas.map(function (alerta, indice) {
      return tratados[indice]
        ? '<li class="tcp-ia-alerta-tratado">' + esc(alerta) +
          ' <span class="tcp-ia-alerta-selo">✓ tratado no modelo</span></li>'
        : "<li>" + esc(alerta) + "</li>";
    }).join("") + "</ul>";
  }
  function resultadoHtml(foco) {
    var html = '<div class="tcp-ia-exemplo"><strong>Demonstração</strong> — somente com informações do modelo. ' +
      "No plano pago, com o adicional de IA ativado, a resposta é gerada " +
      "pela inteligência artificial a partir dos dados reais da empresa.</div>";
    html += '<div class="tcp-ia-cards">';
    html += cartao("destaque", "Resumo", "<p>" + esc(foco.resumo) + "</p>");
    if (foco.acoes && foco.acoes.length)
      html += cartao("pendencia", "Pendências do modelo", pendenciasHtml(foco));
    if (foco.alertas && foco.alertas.length) html += cartao("alerta", "Alertas", alertasHtml(foco));
    if (foco.acoes && foco.acoes.length) html += cartao("acao", "O que fazer agora", acoesHtml(foco));
    if (foco.lembretes && foco.lembretes.length) html += cartao("lembrete", "Lembretes", lista(foco.lembretes));
    html += "</div>";
    return html;
  }
  function lembretesHtml() {
    var listaL = lerLembretes().slice().sort(function (a, b) {
      return new Date(a.quando) - new Date(b.quando);
    });
    if (!listaL.length)
      return '<p class="tcp-ia-vazio">Nenhum lembrete ainda. Peça um acima para ver como funciona — ' +
        "na demonstração ele fica salvo só neste aparelho.</p>";
    var agora = new Date();
    return '<ul class="tcp-ia-lista-lembretes">' + listaL.map(function (l) {
      var quando = new Date(l.quando);
      var vencido = !l.feito && quando <= agora;
      return '<li class="' + (vencido ? "vencido" : "") + '"><span><strong>' + esc(fmtData(quando)) +
        "</strong> — " + esc(l.titulo) + (l.feito ? " (concluído)" : vencido ? " (vencido)" : "") +
        '</span><span class="acoes">' +
        (l.feito ? "" : '<button type="button" data-concluir="' + esc(l.id) + '">Concluir</button>') +
        '<button type="button" class="excluir" data-excluir="' + esc(l.id) + '">Excluir</button>' +
        "</span></li>";
    }).join("") + "</ul>";
  }

  function abrir() {
    if (fundo) return;
    fundo = document.createElement("div");
    fundo.className = "tcp-ia-fundo";
    fundo.innerHTML =
      '<div class="tcp-ia-painel" role="dialog" aria-modal="true" aria-label="Assistente IA (demonstração)">' +
      '<div class="tcp-ia-cabecalho"><div class="tcp-ia-marca">' +
      '<span class="tcp-ia-icone"><svg class="tcp-ia-spark-svg" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2l1.8 6.2L20 10l-6.2 1.8L12 18l-1.8-6.2L4 10l6.2-1.8L12 2zM19 15l.9 3.1L23 19l-3.1.9L19 23l-.9-3.1L15 19l3.1-.9L19 15zM5 15l.7 2.3L8 18l-2.3.7L5 21l-.7-2.3L2 18l2.3-.7L5 15z"/></svg></span>' +
      "<div><h3>Assistente IA</h3>" +
      '<span class="tcp-ia-assinatura">Tá Conferido<span class="tcp-ia-pro">Pro</span>' +
      '<span class="tcp-ia-check" aria-hidden="true">✓</span></span></div></div>' +
      '<button type="button" class="tcp-ia-fechar" id="tcp-ia-fechar">Fechar</button></div>' +
      '<span class="tcp-ia-selo">Demonstração — somente com informações do modelo</span>' +
      '<p class="tcp-ia-intro">' + esc(cfg.intro) + "</p>" +
      '<section class="tcp-ia-agentes" aria-label="Agentes de acompanhamento">' +
      '<div class="tcp-ia-agentes-titulo"><strong>Agentes de acompanhamento</strong>' +
      '<span id="tcp-ia-alertas"></span></div>' +
      '<label class="tcp-ia-label" for="tcp-ia-pedido">Pedir um lembrete</label>' +
      '<input type="text" id="tcp-ia-pedido" placeholder="Ex.: ' + esc(cfg.exemploLembrete) + '">' +
      '<button type="button" class="tcp-ia-criar" id="tcp-ia-criar" disabled>Criar lembrete (simulado)</button>' +
      '<div id="tcp-ia-aviso"></div><div id="tcp-ia-lembretes"></div></section>' +
      '<div class="tcp-ia-focos" role="group" aria-label="Foco da análise">' +
      cfg.focos.map(function (f) {
        return '<button type="button" class="tcp-ia-foco' + (f.id === focoAtual ? " ativo" : "") +
          '" data-foco="' + esc(f.id) + '" aria-pressed="' + (f.id === focoAtual) + '">' +
          esc(f.label) + "</button>";
      }).join("") + "</div>" +
      '<div class="tcp-ia-pergunta"><label class="tcp-ia-label" for="tcp-ia-pergunta">Pergunta (opcional)</label>' +
      '<input type="text" id="tcp-ia-pergunta" placeholder="Ex.: ' + esc(cfg.exemploPergunta) + '"></div>' +
      '<button type="button" class="tcp-ia-analisar" id="tcp-ia-analisar">' +
      '<span class="tcp-ia-spark"><svg class="tcp-ia-spark-svg" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2l1.8 6.2L20 10l-6.2 1.8L12 18l-1.8-6.2L4 10l6.2-1.8L12 2zM19 15l.9 3.1L23 19l-3.1.9L19 23l-.9-3.1L15 19l3.1-.9L19 15zM5 15l.7 2.3L8 18l-2.3.7L5 21l-.7-2.3L2 18l2.3-.7L5 15z"/></svg></span> Analisar com IA</button>' +
      '<div class="tcp-ia-resultado" id="tcp-ia-resultado" aria-live="polite"></div>' +
      "</div>";
    document.body.appendChild(fundo);
    document.addEventListener("keydown", tecla);
    fundo.addEventListener("click", function (e) { if (e.target === fundo) fechar(); });
    fundo.querySelector("#tcp-ia-fechar").addEventListener("click", fechar);

    var pedido = fundo.querySelector("#tcp-ia-pedido");
    var criar = fundo.querySelector("#tcp-ia-criar");
    function pintarAgentes(aviso) {
      fundo.querySelector("#tcp-ia-alertas").textContent = alertasAgora() + " alerta(s) agora";
      fundo.querySelector("#tcp-ia-lembretes").innerHTML = lembretesHtml();
      fundo.querySelector("#tcp-ia-aviso").innerHTML = aviso
        ? '<p class="tcp-ia-aviso">' + esc(aviso) + "</p>" : "";
      fundo.querySelectorAll("[data-concluir]").forEach(function (b) {
        b.addEventListener("click", function () {
          salvarLembretes(lerLembretes().map(function (l) {
            if (l.id === b.getAttribute("data-concluir")) l.feito = true;
            return l;
          }));
          pintarAgentes("Lembrete concluído.");
          pintarBotao();
        });
      });
      fundo.querySelectorAll("[data-excluir]").forEach(function (b) {
        b.addEventListener("click", function () {
          salvarLembretes(lerLembretes().filter(function (l) {
            return l.id !== b.getAttribute("data-excluir");
          }));
          pintarAgentes("Lembrete excluído.");
          pintarBotao();
        });
      });
    }
    pedido.addEventListener("input", function () { criar.disabled = !pedido.value.trim(); });
    pedido.addEventListener("keydown", function (e) {
      if (e.key === "Enter" && pedido.value.trim()) criar.click();
    });
    criar.addEventListener("click", function () {
      var texto = pedido.value.trim();
      if (!texto) return;
      var item = interpretar(texto);
      var listaL = lerLembretes();
      listaL.push({
        id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
        titulo: item.titulo,
        quando: item.quando.toISOString(),
        feito: false
      });
      salvarLembretes(listaL);
      pedido.value = "";
      criar.disabled = true;
      pintarAgentes("Lembrete criado para " + fmtData(item.quando) +
        " (simulado, salvo só neste aparelho).");
      pintarBotao();
      var aviso = fundo.querySelector("#tcp-ia-aviso");
      if (aviso) aviso.scrollIntoView({ behavior: "smooth", block: "center" });
    });
    pintarAgentes("");

    fundo.querySelectorAll("[data-foco]").forEach(function (b) {
      b.addEventListener("click", function () {
        focoAtual = b.getAttribute("data-foco");
        fundo.querySelectorAll("[data-foco]").forEach(function (o) {
          var ativo = o.getAttribute("data-foco") === focoAtual;
          o.classList.toggle("ativo", ativo);
          o.setAttribute("aria-pressed", String(ativo));
        });
      });
    });
    function ligarResultado(foco) {
      var alvo = fundo.querySelector("#tcp-ia-resultado");
      alvo.querySelectorAll("[data-executar-acao]").forEach(function (botaoAcao) {
        botaoAcao.addEventListener("click", function () {
          var indice = parseInt(botaoAcao.getAttribute("data-executar-acao"), 10);
          var texto = foco.acoes[indice];
          if (!texto || botaoAcao.disabled) return;
          var efeito = efeitoDaAcao(foco, indice, texto);
          if (estadoDaAcao(foco, texto)) return; /* já movida: não duplica */
          botaoAcao.disabled = true; /* trava clique duplo enquanto copia */
          var mapa = lerPendencias();
          mapa[chaveAcao(foco, texto)] = {
            feitoEm: new Date().toISOString(), de: efeito.de, para: efeito.para
          };
          salvarPendencias(mapa);
          var mensagem = mensagemDaAcao(foco, efeito);
          function mostrar(copiou) {
            alvo.innerHTML = resultadoHtml(foco);
            ligarResultado(foco);
            var descricao = alvo.querySelectorAll(".tcp-ia-acao-feito")[indice];
            if (descricao)
              descricao.textContent = descricaoFeito(efeito, copiou, !!mensagem);
            pintarAgentes("Pendência do modelo movida: " + efeito.de + " → " + efeito.para +
              " (exemplo, salvo só neste aparelho; nada foi enviado).");
            pintarBotao();
          }
          if (mensagem) {
            copiarTexto("[Demonstração — texto de exemplo] " + mensagem)
              .then(function (copiou) { mostrar(copiou); });
          } else {
            mostrar(false);
          }
        });
      });
      alvo.querySelectorAll("[data-copiar-texto]").forEach(function (botaoCopiar) {
        botaoCopiar.addEventListener("click", function () {
          var indice = parseInt(botaoCopiar.getAttribute("data-copiar-texto"), 10);
          var efeito = efeitoDaAcao(foco, indice, foco.acoes[indice]);
          var mensagem = mensagemDaAcao(foco, efeito);
          copiarTexto("[Demonstração — texto de exemplo] " + mensagem)
            .then(function (copiou) {
              botaoCopiar.textContent = copiou ? "Copiado ✓" : "Selecione e copie o texto";
            });
        });
      });
      var restaurar = alvo.querySelector("#tcp-ia-restaurar-pendencias");
      if (restaurar) restaurar.addEventListener("click", function () {
        salvarPendencias({});
        salvarLembretes(lerLembretes().filter(function (l) { return !l.acaoDemo; }));
        alvo.innerHTML = resultadoHtml(foco);
        ligarResultado(foco);
        pintarAgentes("Pendências do exemplo restauradas neste aparelho.");
        pintarBotao();
      });
    }
    fundo.querySelector("#tcp-ia-analisar").addEventListener("click", function () {
      var foco = cfg.focos.filter(function (f) { return f.id === focoAtual; })[0] || cfg.focos[0];
      var alvo = fundo.querySelector("#tcp-ia-resultado");
      alvo.innerHTML = resultadoHtml(foco);
      ligarResultado(foco);
      alvo.scrollIntoView({ behavior: "smooth", block: "start" });
    });
    var painel = fundo.querySelector(".tcp-ia-painel"); painel.setAttribute("tabindex", "-1"); painel.focus({ preventScroll: true });
  }
  botao.addEventListener("click", abrir);

  /* Atalho para foto/divulgação: ?ia-foto=1 abre, cria o lembrete de exemplo e analisa. */
  if (/[?&]ia-foto=1\b/.test(location.search)) {
    abrir();
    var pedidoFoto = fundo.querySelector("#tcp-ia-pedido");
    pedidoFoto.value = cfg.exemploLembrete;
    pedidoFoto.dispatchEvent(new Event("input", { bubbles: true }));
    fundo.querySelector("#tcp-ia-criar").click();
    fundo.querySelector("#tcp-ia-analisar").click();
    fundo.querySelector(".tcp-ia-painel").scrollTop = 0;
  }
})();
