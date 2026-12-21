/* Assistente IA de exemplo para demonstração — Tá ConferidoPro.
   Modelo visual e de uso do Assistente IA na demonstração, somente com informações do modelo:
   respostas de exemplo por foco e lembrete simulado salvo só neste aparelho.
   A configuração de cada produto vem de window.TCP_IA_DEMO (index.html). */
(function () {
  "use strict";
  var cfg = window.TCP_IA_DEMO;
  if (!cfg || !cfg.focos || !cfg.focos.length) return;
  var CHAVE = "tcp-ia-demo-" + (cfg.slug || "demo") + "-lembretes";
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
  function resultadoHtml(foco) {
    var html = '<div class="tcp-ia-exemplo"><strong>Demonstração</strong> — somente com informações do modelo. ' +
      "No plano pago, com o adicional de IA ativado, a resposta é gerada " +
      "pela inteligência artificial a partir dos dados reais da empresa.</div>";
    html += '<div class="tcp-ia-cards">';
    html += cartao("destaque", "Resumo", "<p>" + esc(foco.resumo) + "</p>");
    if (foco.alertas && foco.alertas.length) html += cartao("alerta", "Alertas", lista(foco.alertas));
    if (foco.acoes && foco.acoes.length) html += cartao("acao", "O que fazer agora", lista(foco.acoes));
    if (foco.lembretes && foco.lembretes.length) html += cartao("lembrete", "Lembretes", lista(foco.lembretes));
    html += "</div>";
    if (foco.cobranca) {
      html += '<div class="tcp-ia-cobranca"><label class="tcp-ia-label" for="tcp-ia-cobranca-texto">' +
        'Cobrança sugerida (exemplo)</label><textarea id="tcp-ia-cobranca-texto" rows="3">' +
        esc(foco.cobranca) + '</textarea><button type="button" class="tcp-ia-copiar" id="tcp-ia-copiar">' +
        "Copiar mensagem</button></div>";
    }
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
    fundo.querySelector("#tcp-ia-analisar").addEventListener("click", function () {
      var foco = cfg.focos.filter(function (f) { return f.id === focoAtual; })[0] || cfg.focos[0];
      var alvo = fundo.querySelector("#tcp-ia-resultado");
      alvo.innerHTML = resultadoHtml(foco);
      var copiar = fundo.querySelector("#tcp-ia-copiar");
      if (copiar) copiar.addEventListener("click", function () {
        var texto = fundo.querySelector("#tcp-ia-cobranca-texto");
        texto.select();
        function pronto() { copiar.textContent = "Copiado ✓"; }
        if (navigator.clipboard && navigator.clipboard.writeText)
          navigator.clipboard.writeText(texto.value).then(pronto).catch(function () {
            document.execCommand("copy"); pronto();
          });
        else { document.execCommand("copy"); pronto(); }
      });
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
