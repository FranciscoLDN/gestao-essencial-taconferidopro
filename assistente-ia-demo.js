/* Analisar IA de exemplo para demonstração — Tá ConferidoPro.
   Modelo visual e de uso do Analisar IA na demonstração, somente com informações do modelo.
   IA exclusiva por empresa: no sistema do cliente aparece só um — sem o adicional,
   só o Analisar IA (incluído no plano: comandos simples, navegação até as telas,
   lembrete simples e pop-up de pendências); com o Analisar IA PRO (adicional no
   plano pago: análises e perguntas complexas e executar ações), o incluído some
   e fica só o PRO, que também faz os comandos simples. Como a demonstração não
   tem cadastro de empresa, o seletor "Ver como" mostra um de cada vez (padrão:
   Analisar IA incluído).
   respostas de exemplo por foco e lembrete simulado salvo só neste aparelho.
   No primeiro acesso do dia, se houver lembrete vencido/de hoje ou alerta do
   modelo ainda não tratado, abre um pop-up de lembrete (uma vez por dia, por
   demonstração, guardado no aparelho).
   "Executar (modelo)" numa ação move só a pendência do modelo neste aparelho
   (conclui alerta/tarefa ou muda a etapa do lead/cliente de exemplo) e, quando
   houver texto final, copia esse texto e mostra o botão de abrir o WhatsApp
   de exemplo — nunca envia nada sozinho nem altera dados reais.
   A pergunta opcional também navega: comandos simples ("abrir cadastro de
   cliente", "contas a pagar", "caixa", "nova venda"...) geram o cartão
   "Ir para a tela (modelo)"; o botão Ir fecha o Analisar IA e abre a tela ou
   o formulário de exemplo desta demonstração. O Analisar IA só navega — não cria,
   salva, cobra nem envia nada; quem preenche e salva é a pessoa, neste
   aparelho. Pergunta sem tela reconhecida mostra atalhos do modelo.
   A configuração de cada produto vem de window.TCP_IA_DEMO (index.html). */
(function () {
  "use strict";
  var cfg = window.TCP_IA_DEMO;
  if (!cfg || !cfg.focos || !cfg.focos.length) return;
  var CHAVE = "tcp-ia-demo-" + (cfg.slug || "demo") + "-lembretes";
  var CHAVE_PEND = "tcp-ia-demo-" + (cfg.slug || "demo") + "-pendencias-modelo";
  var CHAVE_POPUP = "tcp-ia-demo-" + (cfg.slug || "demo") + "-popup-primeiro-acesso";
  /* Ver como (modelo): "incluido" = só Analisar IA; "pro" = só Analisar IA
     PRO. Padrão inicial sempre o incluído; a escolha vale nesta visita. */
  var modoIA = /[?&]ia-modo=pro\b/.test(location.search) ? "pro" : "incluido";
  function nomeIA() { return modoIA === "pro" ? "Analisar IA PRO" : "Analisar IA"; }
  /* Pendência do modelo de cada ação (por produto/foco/ordem da ação):
     tipo, nome de exemplo, etapa de -> para, alerta tratado e texto final.
     Tudo fictício: nenhum cliente, valor ou número real é usado ou alterado. */
  var EFEITOS = {
    "gestao-essencial": {
      resumo: [
        { tipo: "Tarefa", pendencia: "Horário de amanhã sem confirmação (exemplo)", de: "A confirmar", para: "Confirmação preparada", alerta: 1,
          mensagem: "Olá! Tudo bem? Confirmando seu horário de amanhã aqui. Consegue vir? Se precisar remarcar, me chama por aqui. Obrigado!" },
        { tipo: "Cliente", pendencia: "Fiado mais antigo — Maria (exemplo), R$ 180,00", de: "A cobrar", para: "Cobrança preparada", alerta: 0,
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
        { tipo: "Cliente", pendencia: "Título vencido de maior valor (exemplo), R$ 1.250,00", de: "A cobrar", para: "Cobrança preparada", alerta: 0,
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
        { tipo: "Lead", pendencia: "Lead novo do apartamento (exemplo)", de: "Novo", para: "Em contato (rodízio)", alerta: 0 },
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
    var texto = "✓ Feito no modelo pelo Analisar IA PRO — pendência movida: " + efeito.de + " → " + efeito.para +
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
  botao.setAttribute("aria-label", "Abrir " + nomeIA() + " (demonstração)");
  function pintarBotao() {
    var n = alertasAgora();
    botao.setAttribute("aria-label", "Abrir " + nomeIA() + " (demonstração)");
    botao.innerHTML = '<span class="tcp-ia-spark"><svg class="tcp-ia-spark-svg" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2l1.8 6.2L20 10l-6.2 1.8L12 18l-1.8-6.2L4 10l6.2-1.8L12 2zM19 15l.9 3.1L23 19l-3.1.9L19 23l-.9-3.1L15 19l3.1-.9L19 15zM5 15l.7 2.3L8 18l-2.3.7L5 21l-.7-2.3L2 18l2.3-.7L5 15z"/></svg></span> ' + nomeIA() +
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
          '" disabled aria-label="Ação já executada no modelo pelo Analisar IA PRO">✓ Feito</button>'
        : '<button type="button" class="tcp-ia-executar" data-executar-acao="' + indice +
          '" aria-label="Executar no modelo pelo Analisar IA PRO: ' + esc(texto) + '">Executar (modelo)</button>';
      var descricao = feito
        ? '<span class="tcp-ia-acao-feito">' + esc(descricaoFeito(efeito, false, false)) + "</span>"
        : '<span class="tcp-ia-acao-feito" hidden></span>';
      return '<li><span class="tcp-ia-acao-texto">' + esc(texto) + "</span>" + botao + descricao +
        textoFinalHtml(foco, efeito, indice, feito) + "</li>";
    }).join("");
    return '<ul class="tcp-ia-acoes">' + itens + "</ul>" +
      '<p class="tcp-ia-acoes-nota">Na demonstração, executar move só a pendência do modelo ' +
      "neste aparelho (conclui o alerta/tarefa ou muda a etapa do exemplo)" +
      " e copia o texto final, quando houver. Nada é enviado nem alterado em dados reais. " +
      "No plano pago, executar ações é do Analisar IA PRO (adicional Analisar IA PRO), " +
      "sempre com a sua confirmação.</p>";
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

  /* ---------- Navegação por pergunta (modelo) ----------
     Cada destino usa a navegação/formulário reais da própria demonstração
     (funções globais da tela), então o botão Ir cai exatamente onde a pessoa
     cairia tocando no menu. Nada é criado ou salvo pelo Analisar IA: ele só abre a
     tela/formulário de exemplo; preencher e salvar é com a pessoa. */
  function chamar(nome) {
    var fn = window[nome];
    if (typeof fn !== "function") throw new Error("tela indisponível: " + nome);
    return fn.apply(null, Array.prototype.slice.call(arguments, 1));
  }
  function clicar(sel) {
    var el = document.querySelector(sel);
    if (el) el.click();
    return !!el;
  }
  function destino(id, rotulo, nota, padroes, ir) {
    return { id: id, rotulo: rotulo, nota: nota || "", padroes: padroes, ir: ir };
  }
  var NOVO = "(novo|nova|cadastr\\w*|criar|adicionar|incluir|registrar|lancar)";
  var NAVEGACAO = {
    "gestao-essencial": [
      destino("novo-cliente", "Clientes → Novo cliente", "",
        [new RegExp(NOVO + "[^?]*cliente"), /cadastro de cliente/],
        function () { chamar("irPara", "clientes"); chamar("novoCliente"); }),
      destino("novo-agendamento", "Agenda → Novo agendamento", "",
        [new RegExp(NOVO + "[^?]*(agendamento|horario|atendimento)"), /\bagendar\b/, /marcar[^?]*(horario|atendimento)/],
        function () { chamar("irPara", "agenda"); chamar("novoAgendamento"); }),
      destino("nova-venda", "Caixa → Novo recebimento (venda)", "",
        [new RegExp(NOVO + "[^?]*(venda|recebimento|entrada|conta[^?]*receber)"), /\bvenda\b/, /\bvender\b/],
        function () { chamar("irPara", "caixa"); chamar("lancamentoManual", "entrada"); }),
      destino("contas-receber", "Caixa (contas a receber / fiado)",
        "Nesta demonstração as contas a receber e o fiado ficam no Caixa.",
        [/conta[^?]*receber/, /a receber/],
        function () { chamar("irPara", "caixa"); }),
      destino("nova-despesa", "Caixa → Nova despesa (conta a pagar)",
        "Nesta demonstração não há tela separada de contas a pagar: a conta entra como despesa no Caixa.",
        [new RegExp(NOVO + "[^?]*(conta[^?]*pagar|despesa)")],
        function () { chamar("irPara", "caixa"); chamar("lancamentoManual", "saida"); }),
      destino("contas-pagar", "Caixa (contas a pagar / despesas)",
        "Nesta demonstração não há tela separada de contas a pagar: elas ficam no Caixa, como despesas.",
        [/conta[^?]*pagar/, /a pagar/, /\bdespesa\b/, /pagar[^?]*conta/],
        function () { chamar("irPara", "caixa"); }),
      destino("fiado", "Caixa (fiado e cobrança)", "",
        [/fiado/, /cobranca/, /\bcobrar\b/, /inadimpl/],
        function () { chamar("irPara", "caixa"); }),
      destino("agenda", "Agenda", "",
        [/agenda/, /agendamento/, /horario/],
        function () { chamar("irPara", "agenda"); }),
      destino("clientes", "Clientes", "",
        [/cliente/],
        function () { chamar("irPara", "clientes"); }),
      destino("caixa", "Caixa", "",
        [/caixa/, /\bentrada/, /\bsaida/],
        function () { chamar("irPara", "caixa"); }),
      destino("comissoes", "Comissões", "",
        [/comiss/],
        function () { chamar("irPara", "comissoes"); }),
      destino("relatorios", "Relatórios", "",
        [/relatorio/, /\bpdf\b/, /excel/],
        function () { chamar("irPara", "relatorios"); }),
      destino("ajustes", "Ajustes (serviços e profissionais)", "",
        [/ajuste/, /servico/, /profissional/, /equipe/, /configura/],
        function () { chamar("irPara", "ajustes"); })
    ],
    "gestao-pro": [
      destino("nova-conta-pagar", "Contas → Nova conta a pagar", "",
        [new RegExp(NOVO + "[^?]*(conta[^?]*pagar|despesa)"), /cadastr\\w*[^?]*pagar/],
        function () { chamar("go", "contas"); chamar("openForm"); clicar("#segOut"); }),
      destino("novo-cliente", "Contas → Nova conta a receber (cadastro do cliente)",
        "Nesta demonstração o cliente é cadastrado na própria conta a receber, no campo Cliente.",
        [new RegExp(NOVO + "[^?]*(venda|conta[^?]*receber|recebimento|cliente)"), /cadastro de cliente/, /\bvenda\b/, /\bvender\b/],
        function () { chamar("go", "contas"); chamar("openForm"); clicar("#segIn"); }),
      destino("nova-conta", "Contas → Nova conta", "",
        [new RegExp(NOVO + "[^?]*conta")],
        function () { chamar("go", "contas"); chamar("openForm"); }),
      destino("contas-pagar", "Contas → A pagar", "",
        [/conta[^?]*pagar/, /a pagar/, /pagamento/, /despesa/],
        function () { chamar("goContas", "pagar"); }),
      destino("contas-receber", "Contas → A receber", "",
        [/conta[^?]*receber/, /a receber/, /recebimento/],
        function () { chamar("goContas", "receber"); }),
      destino("cobranca", "Contas → Atrasadas (cobrança)", "",
        [/atrasad/, /cobranca/, /\bcobrar\b/, /vencid/, /inadimpl/],
        function () { chamar("goContas", "atrasadas"); }),
      destino("clientes", "Contas → A receber (clientes)",
        "Nesta demonstração os clientes aparecem nas contas a receber.",
        [/cliente/],
        function () { chamar("goContas", "receber"); }),
      destino("agenda", "Início (vencimentos)",
        "Nesta demonstração não há tela de agenda: os vencimentos de hoje e os próximos ficam no Início.",
        [/agenda/, /compromisso/],
        function () { chamar("go", "inicio"); }),
      destino("caixa", "Fluxo (caixa)", "",
        [/caixa/, /fluxo/, /saldo/],
        function () { chamar("go", "fluxo"); }),
      destino("conciliacao", "Conciliação", "",
        [/concilia/, /extrato/, /\bofx\b/, /banco/],
        function () { chamar("go", "conciliacao"); }),
      destino("relatorios", "Relatórios", "",
        [/relatorio/, /\bpdf\b/, /excel/],
        function () { chamar("go", "relatorios"); }),
      destino("equipe", "Equipe", "",
        [/equipe/, /funcionario/, /usuario/, /permiss/],
        function () { chamar("go", "equipe"); }),
      destino("contas", "Contas (vencimentos)", "",
        [/conta/, /\bvenc/],
        function () { chamar("goContas", "abertas"); }),
      destino("inicio", "Início", "",
        [/inicio/, /resumo/, /painel/],
        function () { chamar("go", "inicio"); })
    ],
    "imobpro-imobiliaria": [
      destino("novo-lead", "Leads → Novo lead (cadastro do cliente)", "",
        [new RegExp(NOVO + "[^?]*(lead|cliente)"), /cadastro de (lead|cliente)/],
        function () { chamar("irPara", "leads"); chamar("novoLead"); }),
      destino("novo-imovel", "Imóveis → Novo imóvel", "",
        [new RegExp(NOVO + "[^?]*(imovel|apartamento|casa|terreno)")],
        function () { chamar("irPara", "imoveis"); chamar("formImovel"); }),
      destino("novo-contrato", "Locação → Novo contrato", "",
        [new RegExp(NOVO + "[^?]*(contrato|locacao|aluguel)")],
        function () { chamar("irPara", "locacao"); chamar("formContrato"); }),
      destino("nova-conta-pagar", "Financeiro → Nova conta a pagar", "",
        [new RegExp(NOVO + "[^?]*(conta[^?]*pagar|despesa)")],
        function () {
          chamar("irPara", "financeiro"); chamar("formConta");
          var tipo = document.querySelector('#sheet select[name="tipo"]');
          if (tipo) tipo.value = "Pagar";
        }),
      destino("nova-conta-receber", "Financeiro → Nova conta a receber", "",
        [new RegExp(NOVO + "[^?]*(conta[^?]*receber|recebimento)")],
        function () {
          chamar("irPara", "financeiro"); chamar("formConta");
          var tipo = document.querySelector('#sheet select[name="tipo"]');
          if (tipo) tipo.value = "Receber";
        }),
      destino("novo-corretor", "Comissões → Novo corretor", "",
        [new RegExp(NOVO + "[^?]*corretor")],
        function () { chamar("irPara", "comissoes"); chamar("formCorretor"); }),
      destino("contas-pagar", "Financeiro (contas a pagar)", "",
        [/conta[^?]*pagar/, /a pagar/],
        function () { chamar("irPara", "financeiro"); }),
      destino("financeiro", "Financeiro (contas e caixa)", "",
        [/conta[^?]*receber/, /a receber/, /financeiro/, /caixa/, /conta/],
        function () { chamar("irPara", "financeiro"); }),
      destino("cobranca", "Locação (cobrança de aluguel)", "",
        [/cobranca/, /\bcobrar\b/, /aluguel[^?]*vencid/, /inadimpl/],
        function () { chamar("irPara", "locacao"); }),
      destino("imoveis", "Imóveis", "",
        [/imovel/, /imoveis/, /apartamento/],
        function () { chamar("irPara", "imoveis"); }),
      destino("venda", "Leads (funil de venda)", "",
        [/\bvenda\b/, /\bvender\b/, /fechar[^?]*(venda|negocio)/, /funil/],
        function () { chamar("irPara", "leads"); }),
      destino("agenda", "Painel (visitas de hoje)",
        "Nesta demonstração não há tela de agenda separada: as visitas de hoje ficam no Painel.",
        [/agenda/, /visita/],
        function () { chamar("irPara", "painel"); }),
      destino("leads", "Leads", "",
        [/lead/, /cliente/],
        function () { chamar("irPara", "leads"); }),
      destino("locacao", "Locação", "",
        [/locacao/, /aluguel/, /contrato/, /inquilino/, /proprietario/, /repasse/],
        function () { chamar("irPara", "locacao"); }),
      destino("comissoes", "Comissões (equipe)", "",
        [/comiss/, /corretor/, /equipe/],
        function () { chamar("irPara", "comissoes"); }),
      destino("conciliacao", "Conciliação", "",
        [/concilia/, /extrato/, /\bofx\b/, /banco/],
        function () { chamar("irPara", "conciliacao"); }),
      destino("relatorio", "Relatório", "",
        [/relatorio/, /\bpdf\b/, /excel/],
        function () { chamar("irPara", "relatorio"); }),
      destino("painel", "Painel", "",
        [/painel/, /inicio/, /resumo/],
        function () { chamar("irPara", "painel"); })
    ]
  };
  var ATALHOS = {
    "gestao-essencial": ["novo-cliente", "novo-agendamento", "nova-venda", "nova-despesa", "agenda", "caixa"],
    "gestao-pro": ["novo-cliente", "contas-pagar", "contas-receber", "caixa", "conciliacao", "relatorios"],
    "imobpro-imobiliaria": ["novo-lead", "novo-imovel", "leads", "financeiro", "locacao", "comissoes"]
  };
  var EXEMPLOS_NAV = {
    "gestao-essencial": "abrir cadastro de cliente”, “nova venda”, “contas a pagar” ou “agenda",
    "gestao-pro": "abrir cadastro de cliente”, “contas a pagar”, “caixa” ou “conciliação",
    "imobpro-imobiliaria": "abrir cadastro de lead”, “novo imóvel”, “contas a pagar” ou “locação"
  };
  function destinosDoProduto() { return NAVEGACAO[cfg.slug] || []; }
  function destinoPorId(id) {
    return destinosDoProduto().filter(function (d) { return d.id === id; })[0] || null;
  }
  function reconhecerDestino(pergunta) {
    var t = semAcento(String(pergunta || "")).trim();
    if (!t) return null;
    var lista = destinosDoProduto();
    for (var i = 0; i < lista.length; i++)
      for (var j = 0; j < lista[i].padroes.length; j++)
        if (lista[i].padroes[j].test(t)) return lista[i];
    return null;
  }
  function notaNavegacao(dest) {
    return (dest && dest.nota ? dest.nota + " " : "") +
      "Na demonstração, o botão Ir só abre a tela/formulário de exemplo neste " +
      "aparelho — o " + nomeIA() + " não cria, salva, cobra nem envia nada. Se preencher um " +
      "formulário, quem salva é você, só neste aparelho. No plano pago, o " + nomeIA() +
      (modoIA === "pro" ? " (adicional)" : ", incluído no plano,") +
      " abre a tela real da empresa com o mesmo pedido.";
  }
  function navegacaoHtml(pergunta, mostrarGuia) {
    if ((!pergunta || !String(pergunta).trim()) && !mostrarGuia) return "";
    var dest = reconhecerDestino(pergunta);
    if (dest) {
      return cartao("navegacao", "Ir para a tela (modelo)",
        "<p>Entendi o pedido: <strong>" + esc(dest.rotulo) + "</strong>. " +
        "Toque em Ir que eu fecho o " + nomeIA() + " e abro essa tela da demonstração.</p>" +
        '<button type="button" class="tcp-ia-ir" data-ir-tela="' + esc(dest.id) +
        '" aria-label="Ir para ' + esc(dest.rotulo) + ' (modelo)">Ir para ' +
        esc(dest.rotulo) + " (modelo)</button>" +
        '<p class="tcp-ia-nav-nota">' + esc(notaNavegacao(dest)) + "</p>");
    }
    var atalhos = (ATALHOS[cfg.slug] || []).map(destinoPorId).filter(Boolean);
    if (!atalhos.length) return "";
    return cartao("navegacao", "Ir para uma tela (modelo)",
      (pergunta && String(pergunta).trim()
        ? "<p>Não reconheci uma tela em “" + esc(pergunta) + "”. Na demonstração, o "
        : "<p>Escreva um comando simples na pergunta, ou toque num atalho. Na demonstração, o ") +
      nomeIA() + " navega por comando simples — toque num atalho ou tente “" +
      esc(EXEMPLOS_NAV[cfg.slug] || "abrir caixa") + "”.</p>" +
      '<div class="tcp-ia-atalhos">' + atalhos.map(function (d) {
        return '<button type="button" class="tcp-ia-atalho" data-ir-tela="' + esc(d.id) +
          '" aria-label="Ir para ' + esc(d.rotulo) + ' (modelo)">' + esc(d.rotulo) + "</button>";
      }).join("") + "</div>" +
      '<p class="tcp-ia-nav-nota">' + esc(notaNavegacao(null)) + "</p>");
  }

  function resultadoHtml(foco, pergunta, modo) {
    var html = '<div class="tcp-ia-exemplo"><strong>Demonstração</strong> — somente com informações do modelo. ' +
      (modoIA === "pro"
        ? "Você está vendo como <strong>Analisar IA PRO</strong> (adicional por empresa): " +
          "no plano pago ele responde às análises e perguntas complexas com os dados " +
          "reais da empresa e também faz os comandos simples, a navegação até as " +
          "telas, o lembrete simples e o aviso de pendências. Com o PRO contratado, " +
          "aparece só ele no sistema."
        : "Você está vendo como <strong>Analisar IA</strong> (incluído no plano): " +
          "comandos simples, navegação até as telas, lembrete simples e o aviso de " +
          "pendências. Análises e perguntas complexas são do Analisar IA PRO " +
          "(adicional) — troque no “Ver como” para conhecer. No sistema do cliente " +
          "aparece só um: ou o incluído, ou o PRO.") + "</div>";
    html += '<div class="tcp-ia-cards">';
    html += navegacaoHtml(pergunta, modo === "livre");
    if (modo === "livre") return html + "</div>";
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
      '<div class="tcp-ia-painel" role="dialog" aria-modal="true" aria-label="' + nomeIA() + ' (demonstração)">' +
      '<div class="tcp-ia-cabecalho"><div class="tcp-ia-marca">' +
      '<span class="tcp-ia-icone"><svg class="tcp-ia-spark-svg" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2l1.8 6.2L20 10l-6.2 1.8L12 18l-1.8-6.2L4 10l6.2-1.8L12 2zM19 15l.9 3.1L23 19l-3.1.9L19 23l-.9-3.1L15 19l3.1-.9L19 15zM5 15l.7 2.3L8 18l-2.3.7L5 21l-.7-2.3L2 18l2.3-.7L5 15z"/></svg></span>' +
      "<div><h3>" + nomeIA() + "</h3>" +
      '<span class="tcp-ia-assinatura">Tá Conferido<span class="tcp-ia-pro">Pro</span>' +
      '<span class="tcp-ia-check" aria-hidden="true">✓</span></span></div></div>' +
      '<button type="button" class="tcp-ia-fechar" id="tcp-ia-fechar">Fechar</button></div>' +
      '<span class="tcp-ia-selo">Demonstração — somente com informações do modelo</span>' +
      '<p class="tcp-ia-intro">' + esc(cfg.intro) + "</p>" +
      '<p class="tcp-ia-planos">No sistema da empresa aparece <strong>só um</strong>: ' +
      "sem o adicional, só o <strong>Analisar IA</strong> incluído (comandos simples, " +
      "navegação até as telas, lembrete simples e aviso de pendências); com o " +
      "<strong>Analisar IA PRO</strong> (adicional: análises e perguntas complexas e " +
      "executar ações), o incluído some e fica só o PRO, que também faz os comandos " +
      "simples. Nesta demonstração, escolha como quer ver:</p>" +
      '<div class="tcp-ia-vercomo" role="group" aria-label="Ver como nesta demonstração">' +
      '<span class="tcp-ia-vercomo-rotulo">Ver como:</span>' +
      '<button type="button" class="tcp-ia-vercomo-opcao' + (modoIA === "incluido" ? " ativo" : "") +
      '" data-ver-como="incluido" aria-pressed="' + (modoIA === "incluido") + '">Analisar IA (incluído)</button>' +
      '<button type="button" class="tcp-ia-vercomo-opcao' + (modoIA === "pro" ? " ativo" : "") +
      '" data-ver-como="pro" aria-pressed="' + (modoIA === "pro") + '">Analisar IA PRO (adicional)</button></div>' +
      '<section class="tcp-ia-agentes" aria-label="Agentes de acompanhamento">' +
      '<div class="tcp-ia-agentes-titulo"><strong>Agentes de acompanhamento</strong>' +
      '<span id="tcp-ia-alertas"></span></div>' +
      '<label class="tcp-ia-label" for="tcp-ia-pedido">Pedir um lembrete</label>' +
      '<input type="text" id="tcp-ia-pedido" placeholder="Ex.: ' + esc(cfg.exemploLembrete) + '">' +
      '<button type="button" class="tcp-ia-criar" id="tcp-ia-criar" disabled>Criar lembrete (simulado)</button>' +
      '<div id="tcp-ia-aviso"></div><div id="tcp-ia-lembretes"></div></section>' +
      (modoIA === "pro"
        ? '<div class="tcp-ia-focos" role="group" aria-label="Foco da análise do Analisar IA PRO">' +
          cfg.focos.map(function (f) {
            return '<button type="button" class="tcp-ia-foco' + (f.id === focoAtual ? " ativo" : "") +
              '" data-foco="' + esc(f.id) + '" aria-pressed="' + (f.id === focoAtual) + '">' +
              esc(f.label) + "</button>";
          }).join("") + "</div>"
        : "") +
      '<div class="tcp-ia-pergunta"><label class="tcp-ia-label" for="tcp-ia-pergunta">Pergunta (opcional)</label>' +
      '<input type="text" id="tcp-ia-pergunta" placeholder="Ex.: ' + esc(cfg.exemploPergunta) + '">' +
      '<p class="tcp-ia-pergunta-dica">O ' + nomeIA() + ' também navega nas telas do modelo: peça “' +
      esc(EXEMPLOS_NAV[cfg.slug] || "abrir caixa") +
      '” e toque em ' + nomeIA() + '.</p></div>' +
      '<div class="tcp-ia-botoes">' +
      (modoIA === "pro"
        ? '<button type="button" class="tcp-ia-analisar" id="tcp-ia-analisar-pro" ' +
          'title="Analisar IA PRO, adicional no plano pago: análises e perguntas complexas e também comandos simples">' +
          '<span class="tcp-ia-spark"><svg class="tcp-ia-spark-svg" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2l1.8 6.2L20 10l-6.2 1.8L12 18l-1.8-6.2L4 10l6.2-1.8L12 2zM19 15l.9 3.1L23 19l-3.1.9L19 23l-.9-3.1L15 19l3.1-.9L19 15zM5 15l.7 2.3L8 18l-2.3.7L5 21l-.7-2.3L2 18l2.3-.7L5 15z"/></svg></span> Analisar IA PRO</button>'
        : '<button type="button" class="tcp-ia-analisar" id="tcp-ia-analisar" ' +
          'title="Analisar IA, incluído no plano: comandos simples, sem consumir análises">' +
          '<span class="tcp-ia-spark"><svg class="tcp-ia-spark-svg" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2l1.8 6.2L20 10l-6.2 1.8L12 18l-1.8-6.2L4 10l6.2-1.8L12 2zM19 15l.9 3.1L23 19l-3.1.9L19 23l-.9-3.1L15 19l3.1-.9L19 15zM5 15l.7 2.3L8 18l-2.3.7L5 21l-.7-2.3L2 18l2.3-.7L5 15z"/></svg></span> Analisar IA</button>') + "</div>" +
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
    var perguntaAtual = "";
    function ligarResultado(foco) {
      var alvo = fundo.querySelector("#tcp-ia-resultado");
      alvo.querySelectorAll("[data-ir-tela]").forEach(function (botaoIr) {
        botaoIr.addEventListener("click", function () {
          var dest = destinoPorId(botaoIr.getAttribute("data-ir-tela"));
          if (!dest || botaoIr.disabled) return;
          botaoIr.disabled = true;
          try {
            dest.ir(); /* abre a tela/formulário real da demonstração */
          } catch (e) {
            botaoIr.disabled = false;
            botaoIr.textContent = "Não consegui abrir essa tela aqui — toque para tentar de novo";
            return;
          }
          fechar(); /* fecha o Analisar IA e deixa a tela aberta */
          var campo = document.querySelector(
            "#modal-root input, #sheet input, #overlay.open input, .sheet input");
          if (campo) setTimeout(function () { campo.focus({ preventScroll: true }); }, 80);
          else window.scrollTo(0, 0);
        });
      });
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
            alvo.innerHTML = resultadoHtml(foco, perguntaAtual);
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
        alvo.innerHTML = resultadoHtml(foco, perguntaAtual);
        ligarResultado(foco);
        pintarAgentes("Pendências do exemplo restauradas neste aparelho.");
        pintarBotao();
      });
    }
    fundo.querySelector("#tcp-ia-pergunta").addEventListener("keydown", function (e) {
      if (e.key === "Enter")
        fundo.querySelector(modoIA === "pro" ? "#tcp-ia-analisar-pro" : "#tcp-ia-analisar").click();
    });
    fundo.querySelectorAll("[data-ver-como]").forEach(function (b) {
      b.addEventListener("click", function () {
        var novo = b.getAttribute("data-ver-como");
        if (novo === modoIA) return;
        var pergunta = fundo.querySelector("#tcp-ia-pergunta").value;
        var pedidoAtual = fundo.querySelector("#tcp-ia-pedido").value;
        modoIA = novo;
        fundo.remove(); fundo = null;
        document.removeEventListener("keydown", tecla);
        pintarBotao();
        abrir();
        fundo.querySelector("#tcp-ia-pergunta").value = pergunta;
        var pedidoNovo = fundo.querySelector("#tcp-ia-pedido");
        pedidoNovo.value = pedidoAtual;
        pedidoNovo.dispatchEvent(new Event("input", { bubbles: true }));
      });
    });
    function mostrarResultado(modo) {
      var foco = cfg.focos.filter(function (f) { return f.id === focoAtual; })[0] || cfg.focos[0];
      var alvo = fundo.querySelector("#tcp-ia-resultado");
      perguntaAtual = fundo.querySelector("#tcp-ia-pergunta").value.trim();
      alvo.innerHTML = resultadoHtml(foco, perguntaAtual, modo);
      ligarResultado(foco);
      alvo.scrollIntoView({ behavior: "smooth", block: "start" });
    }
    /* Um botão de cada vez (Ver como): incluído = comando simples/navegação;
       PRO = análise do modelo, que também navega por comando simples. */
    var botaoAnalisar = fundo.querySelector(
      modoIA === "pro" ? "#tcp-ia-analisar-pro" : "#tcp-ia-analisar");
    botaoAnalisar.addEventListener("click", function () {
      mostrarResultado(modoIA === "pro" ? "pro" : "livre");
    });
    var painel = fundo.querySelector(".tcp-ia-painel"); painel.setAttribute("tabindex", "-1"); painel.focus({ preventScroll: true });
  }
  botao.addEventListener("click", abrir);


  /* Pop-up de lembrete no primeiro acesso do dia (demonstração).
     Mostra, no máximo 5 itens: lembretes criados neste aparelho vencidos ou
     de hoje e alertas do "Resumo do dia" do modelo ainda não tratados
     (executar a ação correspondente no modelo trata o alerta). Sem item,
     sem pop-up. Ao mostrar, grava a data local de hoje nesta demonstração:
     fechar, clicar fora, Esc ou abrir o Analisar IA não repete no mesmo dia.
     Nada é enviado e nenhum dado real é usado. */
  function dataLocalHoje() {
    var d = new Date();
    function p(n) { return (n < 10 ? "0" : "") + n; }
    return d.getFullYear() + "-" + p(d.getMonth() + 1) + "-" + p(d.getDate());
  }
  function itensDoPopup() {
    var agora = new Date();
    var fimHoje = new Date(); fimHoje.setHours(23, 59, 59, 999);
    var itens = lerLembretes()
      .filter(function (l) { return !l.feito && new Date(l.quando) <= fimHoje; })
      .sort(function (a, b) { return new Date(a.quando) - new Date(b.quando); })
      .map(function (l) {
        var quando = new Date(l.quando);
        return {
          selo: quando <= agora ? "Lembrete vencido" : "Lembrete de hoje",
          texto: l.titulo + " — " + fmtData(quando)
        };
      });
    var resumo = cfg.focos.filter(function (f) { return f.id === "resumo"; })[0] || cfg.focos[0];
    var tratados = {};
    cfg.focos.forEach(function (foco) {
      /* Só Resumo e Cobrança tratam os alertas do Resumo; os índices de
         alerta dos outros focos são de outros assuntos. */
      if (foco.id !== "resumo" && foco.id !== "cobranca") return;
      (foco.acoes || []).forEach(function (texto, indice) {
        var efeito = efeitoDaAcao(foco, indice, texto);
        if (typeof efeito.alerta === "number" && estadoDaAcao(foco, texto))
          tratados[efeito.alerta] = true;
      });
    });
    (resumo.alertas || []).forEach(function (alerta, indice) {
      if (!tratados[indice]) itens.push({ selo: "Alerta do modelo", texto: alerta });
    });
    return itens;
  }
  function mostrarPopupPrimeiroAcesso() {
    if (fundo) return; /* Analisar IA já aberto: não empilha pop-up */
    var hoje = dataLocalHoje();
    try { if (localStorage.getItem(CHAVE_POPUP) === hoje) return; } catch (e) {}
    var itens = itensDoPopup();
    if (!itens.length) return; /* sem pendência = sem pop-up (e não marca o dia) */
    try { localStorage.setItem(CHAVE_POPUP, hoje); } catch (e) {}
    var visiveis = itens.slice(0, 5);
    var restantes = itens.length - visiveis.length;
    var fundoPopup = document.createElement("div");
    fundoPopup.className = "tcp-ia-popup-fundo";
    fundoPopup.innerHTML =
      '<div class="tcp-ia-popup" role="dialog" aria-modal="true" ' +
      'aria-labelledby="tcp-ia-popup-titulo">' +
      '<div class="tcp-ia-popup-cabecalho"><div class="tcp-ia-marca">' +
      '<span class="tcp-ia-icone"><svg class="tcp-ia-spark-svg" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2l1.8 6.2L20 10l-6.2 1.8L12 18l-1.8-6.2L4 10l6.2-1.8L12 2zM19 15l.9 3.1L23 19l-3.1.9L19 23l-.9-3.1L15 19l3.1-.9L19 15zM5 15l.7 2.3L8 18l-2.3.7L5 21l-.7-2.3L2 18l2.3-.7L5 15z"/></svg></span>' +
      "<div><h3>" + nomeIA() + "</h3>" +
      '<span class="tcp-ia-assinatura">Tá Conferido<span class="tcp-ia-pro">Pro</span>' +
      '<span class="tcp-ia-check" aria-hidden="true">✓</span></span></div></div>' +
      '<button type="button" class="tcp-ia-fechar" id="tcp-ia-popup-fechar" ' +
      'aria-label="Fechar lembrete">Fechar</button></div>' +
      '<div class="tcp-ia-popup-corpo">' +
      '<span class="tcp-ia-selo">Demonstração — somente com informações do modelo</span>' +
      '<h4 id="tcp-ia-popup-titulo">Lembretes do ' + nomeIA() + ' para hoje</h4>' +
      '<p class="tcp-ia-popup-intro">' + itens.length +
      (itens.length === 1 ? " item pedindo" : " itens pedindo") +
      " atenção hoje:</p>" +
      '<ul class="tcp-ia-popup-lista">' + visiveis.map(function (item) {
        return '<li><span class="tcp-ia-popup-selo">' + esc(item.selo) + "</span>" +
          "<span>" + esc(item.texto) + "</span></li>";
      }).join("") + "</ul>" +
      (restantes
        ? '<p class="tcp-ia-popup-mais">+ ' + restantes +
          (restantes === 1 ? " outro item" : " outros itens") +
          " no " + nomeIA() + ".</p>"
        : "") +
      '<p class="tcp-ia-popup-nota">Na demonstração, são informações do modelo ' +
      "salvas só neste aparelho — nada é enviado. No plano pago, o " + nomeIA() +
      (modoIA === "pro" ? " (adicional)" : ", incluído no plano,") +
      " mostra este aviso de pendências no primeiro acesso do " +
      "dia com os dados reais da empresa.</p>" +
      '<div class="tcp-ia-popup-botoes">' +
      '<button type="button" class="tcp-ia-popup-abrir" id="tcp-ia-popup-abrir">' +
      "Abrir " + nomeIA() + "</button>" +
      '<button type="button" class="tcp-ia-popup-entendi" id="tcp-ia-popup-entendi">' +
      "Entendi</button></div></div></div>";
    document.body.appendChild(fundoPopup);
    function fecharPopup(abrirAnalisarIA) {
      fundoPopup.remove();
      document.removeEventListener("keydown", teclaPopup);
      if (abrirAnalisarIA) abrir(); else botao.focus();
    }
    function teclaPopup(e) { if (e.key === "Escape") fecharPopup(false); }
    document.addEventListener("keydown", teclaPopup);
    fundoPopup.addEventListener("click", function (e) {
      if (e.target === fundoPopup) fecharPopup(false);
    });
    fundoPopup.querySelector("#tcp-ia-popup-fechar")
      .addEventListener("click", function () { fecharPopup(false); });
    fundoPopup.querySelector("#tcp-ia-popup-entendi")
      .addEventListener("click", function () { fecharPopup(false); });
    fundoPopup.querySelector("#tcp-ia-popup-abrir")
      .addEventListener("click", function () { fecharPopup(true); });
    fundoPopup.querySelector("#tcp-ia-popup-entendi").focus({ preventScroll: true });
  }
  /* Pequena espera para a demonstração pintar antes do aviso. O atalho de
     foto (?ia-foto=1) abre o Analisar IA direto, sem pop-up nem marcar o dia. */
  if (!/[?&]ia-foto=1\b/.test(location.search))
    setTimeout(mostrarPopupPrimeiroAcesso, 600);

  /* Atalho para foto/divulgação: ?ia-foto=1 abre como Analisar IA PRO, cria
     o lembrete de exemplo e analisa. */
  if (/[?&]ia-foto=1\b/.test(location.search)) {
    modoIA = "pro"; pintarBotao();
    abrir();
    var pedidoFoto = fundo.querySelector("#tcp-ia-pedido");
    pedidoFoto.value = cfg.exemploLembrete;
    pedidoFoto.dispatchEvent(new Event("input", { bubbles: true }));
    fundo.querySelector("#tcp-ia-criar").click();
    fundo.querySelector("#tcp-ia-analisar-pro").click();
    fundo.querySelector(".tcp-ia-painel").scrollTop = 0;
  }
})();
