"use strict";
/* Gestão Essencial — Tá ConferidoPro
   Modelo base demonstrável: dados salvos no aparelho (localStorage).
   A versão de assinatura usa a mesma base na nuvem, com login por empresa. */

const LS_KEY = "gestao-essencial-v1";
const $ = (s, el) => (el || document).querySelector(s);
const $$ = (s, el) => [...(el || document).querySelectorAll(s)];
const uid = () => Math.random().toString(36).slice(2, 9);
const BRL = v => v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

/* Data LOCAL do aparelho (nunca UTC: à noite no Brasil o UTC já virou o dia
   e a agenda "de hoje" mostrava amanhã antes da meia-noite). */
function isoLocal(d) {
  return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
}
function hojeISO(offset = 0) {
  const d = new Date(); d.setDate(d.getDate() + offset);
  return isoLocal(d);
}
function diasEntre(isoA, isoB) { // isoB - isoA em dias
  return Math.round((new Date(isoB + "T12:00:00") - new Date(isoA + "T12:00:00")) / 864e5);
}
function fmtData(iso) {
  const d = new Date(iso + "T12:00:00");
  return d.toLocaleDateString("pt-BR", { weekday: "long", day: "numeric", month: "long" });
}
/* Data sempre dd/mm/aaaa na tela (auditoria 25/12): o campo de data nativo
   mostra no formato do idioma do navegador (12/25/2026 em inglês), então o
   campo é texto com máscara; por dentro continua ISO (aaaa-mm-dd). */
const fmtDataBR = iso => iso ? iso.split("-").reverse().join("/") : "";
function parseDataBR(txt) {
  const m = String(txt || "").trim().match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
  if (!m) return "";
  const dia = +m[1], mes = +m[2], ano = +m[3];
  const d = new Date(ano, mes - 1, dia);
  if (d.getFullYear() !== ano || d.getMonth() !== mes - 1 || d.getDate() !== dia) return "";
  return isoLocal(d);
}
window.mascaraDataBR = el => {
  const dig = el.value.replace(/\D/g, "").slice(0, 8);
  el.value = dig.length > 4 ? dig.slice(0, 2) + "/" + dig.slice(2, 4) + "/" + dig.slice(4)
    : dig.length > 2 ? dig.slice(0, 2) + "/" + dig.slice(2) : dig;
};
const campoDataBR = (iso, attrs = "") =>
  `<input type="text" inputmode="numeric" placeholder="dd/mm/aaaa" maxlength="10" autocomplete="off" value="${fmtDataBR(iso)}" oninput="mascaraDataBR(this)" ${attrs}>`;
function fmtDataCurta(iso) {
  const d = new Date(iso + "T12:00:00");
  return d.toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit" });
}
function addDias(iso, n) {
  const d = new Date(iso + "T12:00:00"); d.setDate(d.getDate() + n);
  return isoLocal(d);
}
function horaFim(hora, durMin) {
  const [h, m] = hora.split(":").map(Number);
  const t = h * 60 + m + durMin;
  return String(Math.floor(t / 60)).padStart(2, "0") + ":" + String(t % 60).padStart(2, "0");
}
const soDigitos = s => String(s || "").replace(/\D/g, "");
function waLink(telefone, texto) {
  let n = soDigitos(telefone);
  if (n.length === 10 || n.length === 11) n = "55" + n;
  return "https://wa.me/" + n + "?text=" + encodeURIComponent(texto);
}

/* ---------------- dados de exemplo (salão) ---------------- */
function seed() {
  const hoje = hojeISO(), ontem = hojeISO(-1), amanha = hojeISO(1);
  const prof = [
    { id: "p1", nome: "Ana Paula", funcao: "Cabeleireira", comissao: 40, cor: "#7c3aed", ativo: true },
    { id: "p2", nome: "Bruno", funcao: "Barbeiro", comissao: 50, cor: "#2563eb", ativo: true },
    { id: "p3", nome: "Carla", funcao: "Manicure", comissao: 45, cor: "#db2777", ativo: true },
  ];
  const serv = [
    { id: "s1", nome: "Corte feminino", preco: 80, duracao: 60, ativo: true },
    { id: "s2", nome: "Escova", preco: 60, duracao: 45, ativo: true },
    { id: "s3", nome: "Coloração", preco: 180, duracao: 120, ativo: true },
    { id: "s4", nome: "Corte masculino", preco: 45, duracao: 40, ativo: true },
    { id: "s5", nome: "Barba", preco: 35, duracao: 30, ativo: true },
    { id: "s6", nome: "Manicure", preco: 40, duracao: 45, ativo: true },
    { id: "s7", nome: "Pedicure", preco: 45, duracao: 50, ativo: true },
    { id: "s8", nome: "Sobrancelha", preco: 30, duracao: 20, ativo: true },
  ];
  const cli = [
    { id: "c1", nome: "Mariana Souza", telefone: "(11) 98765-1001", faltas: 0, obs: "" },
    { id: "c2", nome: "Juliana Prado", telefone: "(11) 98765-1002", faltas: 1, obs: "Prefere sábado de manhã" },
    { id: "c3", nome: "Rafael Lima", telefone: "(11) 98765-1003", faltas: 0, obs: "" },
    { id: "c4", nome: "Fernanda Alves", telefone: "(11) 98765-1004", faltas: 2, obs: "" },
    { id: "c5", nome: "Carlos Eduardo", telefone: "(11) 98765-1005", faltas: 0, obs: "" },
    { id: "c6", nome: "Patrícia Gomes", telefone: "(11) 98765-1006", faltas: 0, obs: "Alergia a amônia" },
    { id: "c7", nome: "Thiago Santos", telefone: "(11) 98765-1007", faltas: 0, obs: "" },
    { id: "c8", nome: "Beatriz Rocha", telefone: "(11) 98765-1008", faltas: 0, obs: "" },
  ];
  const ag = [
    { id: uid(), clienteId: "c1", profissionalId: "p1", servicoId: "s1", data: hoje, hora: "09:00", status: "concluido", origem: "balcao", pagamento: "Pix" },
    { id: uid(), clienteId: "c3", profissionalId: "p2", servicoId: "s4", data: hoje, hora: "09:30", status: "concluido", origem: "link", pagamento: "Cartão" },
    { id: uid(), clienteId: "c6", profissionalId: "p3", servicoId: "s6", data: hoje, hora: "10:00", status: "concluido", origem: "balcao", pagamento: "Fiado" },
    { id: uid(), clienteId: "c2", profissionalId: "p1", servicoId: "s3", data: hoje, hora: "11:00", status: "confirmado", origem: "link", pagamento: "" },
    { id: uid(), clienteId: "c5", profissionalId: "p2", servicoId: "s5", data: hoje, hora: "13:30", status: "agendado", origem: "balcao", pagamento: "" },
    { id: uid(), clienteId: "c8", profissionalId: "p3", servicoId: "s7", data: hoje, hora: "14:00", status: "agendado", origem: "link", pagamento: "" },
    { id: uid(), clienteId: "c4", profissionalId: "p1", servicoId: "s2", data: hoje, hora: "15:30", status: "agendado", origem: "balcao", pagamento: "" },
    { id: uid(), clienteId: "c7", profissionalId: "p2", servicoId: "s4", data: amanha, hora: "10:00", status: "agendado", origem: "link", pagamento: "" },
    { id: uid(), clienteId: "c1", profissionalId: "p3", servicoId: "s6", data: amanha, hora: "11:00", status: "agendado", origem: "balcao", pagamento: "" },
    { id: uid(), clienteId: "c2", profissionalId: "p1", servicoId: "s2", data: ontem, hora: "10:00", status: "concluido", origem: "balcao", pagamento: "Pix" },
    { id: uid(), clienteId: "c4", profissionalId: "p3", servicoId: "s6", data: ontem, hora: "14:00", status: "faltou", origem: "balcao", pagamento: "" },
    { id: uid(), clienteId: "c7", profissionalId: "p2", servicoId: "s4", data: hojeISO(-9), hora: "16:00", status: "concluido", origem: "balcao", pagamento: "Fiado" },
  ];
  const caixaDe = (a) => {
    const s = serv.find(x => x.id === a.servicoId), p = prof.find(x => x.id === a.profissionalId);
    const c = cli.find(x => x.id === a.clienteId);
    return {
      id: uid(), data: a.data, tipo: "entrada",
      descricao: s.nome + " — " + c.nome, valor: s.preco, forma: a.pagamento,
      agendamentoId: a.id, profissionalId: p.id,
      comissaoValor: +(s.preco * p.comissao / 100).toFixed(2), comissaoPaga: false,
      clienteId: c.id, recebido: a.pagamento !== "Fiado",
      tentativas: [], promessa: "",
    };
  };
  const caixa = ag.filter(a => a.status === "concluido").map(caixaDe);
  // fiado antigo de exemplo: já cobrado uma vez e com promessa vencida ontem
  const fiadoAntigo = caixa.find(e => e.clienteId === "c7" && !e.recebido);
  if (fiadoAntigo) { fiadoAntigo.tentativas = [hojeISO(-3)]; fiadoAntigo.promessa = hojeISO(-1); }
  caixa.push({ id: uid(), data: hoje, tipo: "saida", descricao: "Produtos (shampoo e tintura)", valor: 96.5, forma: "Pix", agendamentoId: "", profissionalId: "", comissaoValor: 0, comissaoPaga: true, clienteId: "", recebido: true });
  return {
    negocio: { nome: "Salão Bela Vista", ramo: "Salão de beleza" },
    profissionais: prof, servicos: serv, clientes: cli, agendamentos: ag, caixa,
    adiados: {}, fase1Exemplo: true,
  };
}

let db;
try { db = JSON.parse(localStorage.getItem(LS_KEY)) || seed(); }
catch { db = seed(); }
function salvar() { localStorage.setItem(LS_KEY, JSON.stringify(db)); }
/* Fase 1 (v22): campos novos sem apagar nada do que já estava salvo. */
db.adiados = db.adiados || {};
db.caixa.forEach(e => { e.tentativas = e.tentativas || []; if (e.promessa === undefined) e.promessa = ""; });
db.agendamentos.forEach(a => { a.tentativas = a.tentativas || []; });
if (!db.fase1Exemplo && db.negocio && db.negocio.nome === "Salão Bela Vista") {
  // demonstração antiga guardada no aparelho: entra o fiado antigo de exemplo
  // para a fila "Hoje precisa de você" mostrar a cobrança com promessa vencida
  const cli7 = db.clientes.find(c => c.nome === "Thiago Santos");
  const prof2 = db.profissionais.find(p => p.nome === "Bruno");
  const serv4 = db.servicos.find(x => x.nome === "Corte masculino");
  if (cli7 && prof2 && serv4 && !db.caixa.some(e => e.clienteId === cli7.id && !e.recebido)) {
    const agId = uid(), dataFiado = hojeISO(-9);
    db.agendamentos.push({ id: agId, clienteId: cli7.id, profissionalId: prof2.id, servicoId: serv4.id, data: dataFiado, hora: "16:00", status: "concluido", origem: "balcao", pagamento: "Fiado", tentativas: [] });
    db.caixa.push({ id: uid(), data: dataFiado, tipo: "entrada", descricao: serv4.nome + " — " + cli7.nome, valor: serv4.preco, forma: "Fiado", agendamentoId: agId, profissionalId: prof2.id, comissaoValor: +(serv4.preco * prof2.comissao / 100).toFixed(2), comissaoPaga: false, clienteId: cli7.id, recebido: false, tentativas: [hojeISO(-3)], promessa: hojeISO(-1) });
  }
  db.fase1Exemplo = true;
}
salvar();

const profDe = id => db.profissionais.find(p => p.id === id) || { nome: "—", cor: "#999", comissao: 0 };
const servDe = id => db.servicos.find(s => s.id === id) || { nome: "—", preco: 0, duracao: 30 };
const cliDe = id => db.clientes.find(c => c.id === id) || { nome: "—", telefone: "", faltas: 0 };

/* ---------------- estado da tela ---------------- */
let tela = "agenda";
let dataAgenda = hojeISO();
let dataCaixa = hojeISO();
let periodoComissao = "mes";
let buscaCliente = "";
const modoCliente = new URLSearchParams(location.search).has("agendar");

const ICONS = {
  agenda: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4M16 3v4"/></svg>',
  caixa: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="3" y="6" width="18" height="13" rx="3"/><path d="M3 10h18M7 15h4"/></svg>',
  clientes: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.8-3.2 3.4-5 6.5-5s5.7 1.8 6.5 5M16.5 5.2a3.5 3.5 0 0 1 0 6.1M18.6 15.4c1.5.7 2.6 2.2 3 4.6"/></svg>',
  comissoes: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 7v10M15 9.2c-.6-.8-1.7-1.2-3-1.2-1.7 0-3 .9-3 2.1 0 2.9 6 1.6 6 4 0 1.2-1.3 2.1-3 2.1-1.4 0-2.6-.6-3.2-1.5"/></svg>',
  relatorios: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 20V10M10 20V4M16 20v-8M22 20H2"/></svg>',
  ajustes: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 8h10M18 8h2M4 16h4M12 16h8"/><circle cx="16" cy="8" r="2.2"/><circle cx="10" cy="16" r="2.2"/></svg>',
};
const CHECK = '<svg viewBox="0 0 24 24" fill="none" stroke="#1db954" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12.5l5.2 5L20 6.5"/></svg>';

function toast(msg) {
  const t = document.createElement("div");
  t.className = "toast"; t.textContent = msg;
  $("#toast-root").appendChild(t);
  setTimeout(() => t.remove(), 3400);
}
function abrirModal(html) {
  $("#modal-root").innerHTML = `<div class="overlay" id="overlay"><div class="sheet" role="dialog">${html}</div></div>`;
  $("#overlay").addEventListener("click", e => { if (e.target.id === "overlay") fecharModal(); });
}
function fecharModal() { $("#modal-root").innerHTML = ""; }
window.fecharModal = fecharModal;

function render() {
  if (modoCliente) return renderCliente();
  const telas = { agenda: telaAgenda, caixa: telaCaixa, clientes: telaClientes, comissoes: telaComissoes, relatorios: telaRelatorios, ajustes: telaAjustes };
  $("#app").innerHTML = `
    <header class="topbar">
      <div class="logo">${CHECK}</div>
      <div class="biz"><b>${esc(db.negocio.nome)}</b><span>Gestão Essencial · Tá Conferido<span class="tcp-pro">Pro</span><span class="tcp-check" aria-hidden="true">✓</span></span></div>
      <div class="spacer"></div>
      <button class="btn-link-agenda" onclick="abrirLinkAgendamento()">Link do cliente</button>
    </header>
    <main><div class="demo-banner" role="note"><span><b>Demonstração</b> com dados de exemplo, sem login. Suas alterações ficam salvas só neste aparelho; nada é enviado. No plano pago (R$ 79/mês, sem IA): login da equipe e dados na nuvem. Quer inteligência artificial? É o Gestão Pro, com Analisar IA PRO incluída.</span><a class="demo-banner-btn" href="https://wa.me/5511952316451?text=Ol%C3%A1%21%20Vi%20a%20demonstra%C3%A7%C3%A3o%20do%20Gest%C3%A3o%20Essencial%20e%20quero%20assinar%20o%20plano%20pago." target="_blank" rel="noopener">Assinar no WhatsApp</a><a class="demo-banner-btn" href="mailto:contato@taconferidopro.com.br">contato@taconferidopro.com.br</a></div>${telas[tela]()}</main>
    <nav class="bottomnav">
      ${[["agenda", "Agenda"], ["caixa", "Caixa"], ["clientes", "Clientes"], ["comissoes", "Comissões"], ["relatorios", "Relatórios"], ["ajustes", "Ajustes"]]
        .map(([id, nome]) => `<button class="${tela === id ? "active" : ""}" onclick="irPara('${id}')">${ICONS[id]}${nome}</button>`).join("")}
    </nav>`;
  window.scrollTo(0, 0);
}
window.irPara = id => { tela = id; render(); };

/* ================= AGENDA ================= */
const STATUS = { agendado: "Agendado", confirmado: "Confirmado", concluido: "Concluído", faltou: "Faltou", cancelado: "Cancelado" };

function telaAgenda() {
  const doDia = db.agendamentos.filter(a => a.data === dataAgenda && a.status !== "cancelado")
    .sort((a, b) => a.hora.localeCompare(b.hora));
  const ativos = doDia.filter(a => ["agendado", "confirmado"].includes(a.status));
  const faturado = db.caixa.filter(e => e.data === dataAgenda && e.tipo === "entrada" && e.recebido)
    .reduce((s, e) => s + e.valor, 0);
  const titulo = dataAgenda === hojeISO() ? "Hoje" : dataAgenda === hojeISO(1) ? "Amanhã" : dataAgenda === hojeISO(-1) ? "Ontem" : "";
  return `
    <div class="datebar">
      <button class="nav" onclick="mudarData(-1)" aria-label="Dia anterior">‹</button>
      <div class="label"><b>${titulo ? titulo + " • " : ""}${fmtData(dataAgenda)}</b>
      <span>${ativos.length} atendimento(s) por fazer</span></div>
      <button class="nav" onclick="mudarData(1)" aria-label="Próximo dia">›</button>
    </div>
    <div class="acao-topo"><button class="btn primary" onclick="novoAgendamento()">+ Agendar</button></div>
    ${dataAgenda === hojeISO() ? filaHojeHtml() : ""}
    <div class="summary">
      <div class="box"><span>Agendados</span><b>${doDia.filter(a => a.status !== "faltou").length}</b></div>
      <div class="box"><span>Concluídos</span><b>${doDia.filter(a => a.status === "concluido").length}</b></div>
      <div class="box"><span>Recebido</span><b class="money pos">${BRL(faturado)}</b></div>
    </div>
    ${doDia.length ? doDia.map(cardAgendamento).join("") : `
      <div class="card empty"><b>Nenhum agendamento neste dia</b>Toque em “+ Agendar” ou compartilhe o link de agendamento com seus clientes.</div>`}`;
}
window.mudarData = n => { dataAgenda = addDias(dataAgenda, n); render(); };

function cardAgendamento(a) {
  const c = cliDe(a.clienteId), p = profDe(a.profissionalId), s = servDe(a.servicoId);
  const aberto = ["agendado", "confirmado"].includes(a.status);
  const lembrete = `Olá, ${c.nome.split(" ")[0]}! Aqui é do ${db.negocio.nome}. Confirmando seu horário: ${s.nome} ${a.data === hojeISO() ? "hoje" : "dia " + fmtDataCurta(a.data)} às ${a.hora} com ${p.nome}. Podemos confirmar?`;
  return `<div class="card appt ${aberto ? "" : "done"}">
    <div class="time"><b>${a.hora}</b><span>até ${horaFim(a.hora, s.duracao)}</span></div>
    <div class="body">
      <div class="row"><span class="who grow">${esc(c.nome)}</span>
        <span class="badge b-${a.status}">${STATUS[a.status]}</span>
        ${a.origem === "link" ? '<span class="badge b-link">pelo link</span>' : ""}</div>
      <div class="what row" style="gap:7px;margin-top:4px"><span class="dot" style="background:${p.cor}"></span>
        ${esc(s.nome)} com ${esc(p.nome)} • <span class="price money">${BRL(s.preco)}</span></div>
      ${c.faltas >= 2 && aberto ? `<div class="small" style="color:var(--red);font-weight:600;margin-top:4px">⚠ Já faltou ${c.faltas} vezes — considere pedir sinal.</div>` : ""}
      ${aberto ? `<div class="actions">
        <button class="btn primary" onclick="concluir('${a.id}')">✓ Concluir</button>
        <a class="btn btn-wa" style="text-decoration:none" target="_blank" rel="noopener" onclick="registrarTentativaSilenciosa('ag','${a.id}')" href="${waLink(c.telefone, lembrete)}">WhatsApp</a>
        ${a.status === "agendado" ? `<button class="btn" onclick="mudarStatus('${a.id}','confirmado')">Confirmar</button>` : ""}
        <button class="btn ghost" onclick="menuAgendamento('${a.id}')">Mais</button>
      </div>
      <div class="actions secondary">
        <button class="btn small" onclick="editarAgendamento('${a.id}')">✎ Editar</button>
        <button class="btn small danger-soft" onclick="excluirAgendamento('${a.id}')">Excluir</button>
      </div>` : ""}
      ${a.status === "concluido" ? (() => { const e = db.caixa.find(x => x.agendamentoId === a.id); return `
        <div class="small muted" style="margin-top:6px">${e && !e.recebido ? "Fiado em aberto" : "Pago"}: ${esc(a.pagamento)}${e ? " • " + BRL(e.valor) + " • comissão de " + esc(p.nome) + ": " + BRL(e.comissaoValor) + (e.comissaoPaga ? " (já paga)" : "") : ""}</div>
        <div class="actions secondary">
          <button class="btn small" onclick="verNoCaixa('${a.data}')">Ver no caixa</button>
          <button class="btn small danger-soft" onclick="excluirAgendamento('${a.id}')">Excluir e estornar</button>
        </div>`; })() : ""}
      ${a.status === "faltou" ? `<div class="actions secondary">
          <button class="btn small" onclick="reabrirAgendamento('${a.id}')">Reabrir</button>
          <button class="btn small danger-soft" onclick="excluirAgendamento('${a.id}')">Excluir</button>
        </div>` : ""}
    </div></div>`;
}

window.mudarStatus = (id, status) => {
  const a = db.agendamentos.find(x => x.id === id); if (!a) return;
  a.status = status; salvar(); render();
  toast(status === "confirmado" ? "Horário confirmado ✓" : "Atualizado");
};
window.menuAgendamento = id => {
  const a = db.agendamentos.find(x => x.id === id), c = cliDe(a.clienteId);
  abrirModal(`<button class="close" onclick="fecharModal()">✕</button>
    <h2>${esc(c.nome)}</h2><p class="sub">${a.hora} • ${esc(servDe(a.servicoId).nome)} com ${esc(profDe(a.profissionalId).nome)}</p>
    <button class="btn block" style="margin-bottom:10px" onclick="editarAgendamento('${id}')">✎ Editar agendamento</button>
    <button class="btn block" style="margin-bottom:10px" onclick="registrarFalta('${id}')">Cliente faltou</button>
    <button class="btn block" style="margin-bottom:10px" onclick="mudarStatus('${id}','cancelado');fecharModal()">Cancelar agendamento</button>
    <button class="btn block danger" onclick="excluirAgendamento('${id}')">Excluir agendamento</button>`);
};
window.registrarFalta = id => {
  const a = db.agendamentos.find(x => x.id === id), c = cliDe(a.clienteId);
  a.status = "faltou"; c.faltas = (c.faltas || 0) + 1;
  salvar(); fecharModal(); render();
  toast(`Falta registrada para ${c.nome.split(" ")[0]} (${c.faltas} no total)`);
};

window.verNoCaixa = data => { dataCaixa = data; tela = "caixa"; fecharModal(); render(); };
window.verNaAgenda = data => { dataAgenda = data; tela = "agenda"; fecharModal(); render(); };
window.editarAgendamento = id => {
  const a = db.agendamentos.find(x => x.id === id); if (!a) return;
  if (a.status === "concluido") return toast("Atendimento concluído não se edita direto: exclua e estorne, depois agende e conclua de novo");
  na = { editandoId: id, clienteId: a.clienteId, profissionalId: a.profissionalId, servicoId: a.servicoId, data: a.data, hora: a.hora, nome: "", tel: "" };
  desenharNovoAgendamento();
};
window.excluirAgendamento = id => {
  const a = db.agendamentos.find(x => x.id === id); if (!a) return;
  const c = cliDe(a.clienteId), s = servDe(a.servicoId);
  const e = db.caixa.find(x => x.agendamentoId === id);
  if (a.status === "concluido" && e && e.comissaoPaga)
    return alert("Não dá para excluir: a comissão deste atendimento já foi paga e saiu do caixa. Excluir agora quebraria o fechamento. Se o valor estava errado, lance um ajuste manual em Caixa (recebimento ou despesa) explicando na descrição.");
  let efeito = "Ele sai da agenda de vez (diferente de cancelar, que só tira do dia).";
  if (a.status === "concluido" && e) efeito = e.recebido
    ? `Isso ESTORNA o lançamento de ${BRL(e.valor)} no caixa e a comissão de ${BRL(e.comissaoValor)} de ${profDe(a.profissionalId).nome}.`
    : `Isso apaga o fiado em aberto de ${BRL(e.valor)} em Caixa › A receber (a comissão ainda não tinha contado).`;
  if (a.status === "faltou") efeito = `A falta registrada para ${c.nome.split(" ")[0]} também é retirada do cadastro.`;
  if (!confirm(`Excluir o agendamento de ${c.nome} (${s.nome}, ${fmtDataCurta(a.data)} às ${a.hora})?\n\n${efeito}`)) return;
  if (a.status === "faltou") { const cli = db.clientes.find(x => x.id === a.clienteId); if (cli) cli.faltas = Math.max(0, (cli.faltas || 0) - 1); }
  db.caixa = db.caixa.filter(x => x.agendamentoId !== id);
  db.agendamentos = db.agendamentos.filter(x => x.id !== id);
  salvar(); fecharModal(); render();
  toast(a.status === "concluido" ? "Agendamento excluído e caixa/comissão estornados" : "Agendamento excluído");
};
window.reabrirAgendamento = id => {
  const a = db.agendamentos.find(x => x.id === id); if (!a) return;
  const cli = db.clientes.find(x => x.id === a.clienteId);
  if (cli) cli.faltas = Math.max(0, (cli.faltas || 0) - 1);
  a.status = "agendado"; salvar(); render();
  toast("Agendamento reaberto e falta retirada do cadastro");
};

/* concluir atendimento -> caixa + comissão */
let concluirId = null, concluirForma = "Pix";
window.concluir = id => {
  concluirId = id; concluirForma = "Pix";
  const a = db.agendamentos.find(x => x.id === id);
  const c = cliDe(a.clienteId), p = profDe(a.profissionalId), s = servDe(a.servicoId);
  abrirModal(`<button class="close" onclick="fecharModal()">✕</button>
    <h2>Concluir atendimento</h2>
    <p class="sub">${esc(s.nome)} • ${esc(c.nome)} com ${esc(p.nome)}</p>
    <div class="field"><label>Valor cobrado (R$)</label>
      <input id="conc-valor" type="number" inputmode="decimal" step="0.01" min="0" value="${s.preco.toFixed(2)}" oninput="atualizarComissao()"></div>
    <div class="field"><label>Como o cliente pagou?</label>
      <div class="paymethods" id="conc-formas">
        ${["Pix", "Cartão", "Dinheiro", "Fiado"].map(f =>
          `<button class="${f === "Pix" ? "sel" : ""}" onclick="escolherForma(this,'${f}')">${f}</button>`).join("")}
      </div>
      <div class="hint" id="conc-hint">Comissão de ${esc(p.nome)} (${p.comissao}%): <b id="conc-comissao">${BRL(s.preco * p.comissao / 100)}</b> — entra automática em Comissões.</div>
    </div>
    <button class="btn primary block" onclick="confirmarConclusao()">Confirmar e lançar no caixa</button>`);
};
window.escolherForma = (btn, forma) => {
  concluirForma = forma;
  $$("#conc-formas button").forEach(b => b.classList.toggle("sel", b === btn));
};
window.atualizarComissao = () => {
  const a = db.agendamentos.find(x => x.id === concluirId), p = profDe(a.profissionalId);
  const v = parseFloat($("#conc-valor").value) || 0;
  $("#conc-comissao").textContent = BRL(v * p.comissao / 100);
};
window.confirmarConclusao = () => {
  const a = db.agendamentos.find(x => x.id === concluirId);
  const c = cliDe(a.clienteId), p = profDe(a.profissionalId), s = servDe(a.servicoId);
  const valor = parseFloat($("#conc-valor").value) || 0;
  if (valor <= 0) return toast("Informe o valor cobrado");
  a.status = "concluido"; a.pagamento = concluirForma;
  db.caixa.push({
    id: uid(), data: a.data, tipo: "entrada",
    descricao: s.nome + " — " + c.nome, valor, forma: concluirForma,
    agendamentoId: a.id, profissionalId: p.id,
    comissaoValor: +(valor * p.comissao / 100).toFixed(2), comissaoPaga: false,
    clienteId: c.id, recebido: concluirForma !== "Fiado", tentativas: [], promessa: "",
  });
  salvar(); fecharModal(); render();
  toast(concluirForma === "Fiado"
    ? `Lançado como fiado — fica em Caixa › A receber. Próxima ação: se não pagar em 3 dias, entra na fila "Hoje precisa de você".`
    : `✓ ${BRL(valor)} no caixa • comissão de ${p.nome}: ${BRL(valor * p.comissao / 100)}`);
};

/* ---------------- novo agendamento (balcão) ---------------- */
const HORARIOS = ["08:00","08:30","09:00","09:30","10:00","10:30","11:00","11:30","13:00","13:30","14:00","14:30","15:00","15:30","16:00","16:30","17:00","17:30","18:00","18:30"];
function horarioOcupado(profId, data, hora, duracao, ignorarId) {
  const ini = hora.split(":").map(Number), iniMin = ini[0] * 60 + ini[1], fimMin = iniMin + duracao;
  return db.agendamentos.some(a => {
    if (a.id === ignorarId) return false;
    if (a.profissionalId !== profId || a.data !== data || ["cancelado", "faltou"].includes(a.status)) return false;
    const [h, m] = a.hora.split(":").map(Number), aIni = h * 60 + m, aFim = aIni + servDe(a.servicoId).duracao;
    return iniMin < aFim && fimMin > aIni;
  });
}

let na = null; // estado do novo agendamento
window.novoAgendamento = () => {
  na = { editandoId: "", clienteId: "", profissionalId: db.profissionais.find(p => p.ativo)?.id || "", servicoId: db.servicos.find(s => s.ativo)?.id || "", data: dataAgenda, hora: "", nome: "", tel: "" };
  desenharNovoAgendamento();
};
function desenharNovoAgendamento() {
  // preserva o que já foi digitado ao redesenhar (troca de horário/profissional)
  const nomeAtual = $("#na-nome"), telAtual = $("#na-tel");
  if (nomeAtual) na.nome = nomeAtual.value;
  if (telAtual) na.tel = telAtual.value;
  const s = servDe(na.servicoId);
  abrirModal(`<button class="close" onclick="fecharModal()">✕</button>
    <h2>${na.editandoId ? "Editar agendamento" : "Novo agendamento"}</h2><p class="sub">Escolha cliente, serviço, profissional e horário.</p>
    <div class="field"><label>Cliente</label>
      <select id="na-cliente" onchange="escolherClienteAgendamento(this.value)">
        <option value="">— cliente novo (preencher abaixo) —</option>
        ${db.clientes.slice().sort((x, y) => x.nome.localeCompare(y.nome))
          .map(c => `<option value="${c.id}" ${na.clienteId === c.id ? "selected" : ""}>${esc(c.nome)}</option>`).join("")}
      </select>
      ${na.sugerido ? '<div class="hint">Serviço e profissional preenchidos pelo último atendimento deste cliente — pode trocar.</div>' : ""}</div>
    <div class="grid2">
      <div class="field"><label>Nome (se novo)</label><input id="na-nome" placeholder="Nome do cliente" value="${esc(na.nome || "")}"></div>
      <div class="field"><label>WhatsApp (se novo)</label><input id="na-tel" inputmode="tel" placeholder="(11) 9...." value="${esc(na.tel || "")}"></div>
    </div>
    <div class="field"><label>Serviço</label>
      <select onchange="na.servicoId=this.value;na.hora='';desenharNovoAgendamento()">
        ${db.servicos.filter(x => x.ativo || x.id === na.servicoId).map(x =>
          `<option value="${x.id}" ${na.servicoId === x.id ? "selected" : ""}>${esc(x.nome)} — ${BRL(x.preco)} (${x.duracao} min)${x.ativo ? "" : " — inativo"}</option>`).join("")}
      </select></div>
    <div class="field"><label>Profissional</label>
      <div class="pick">${db.profissionais.filter(p => p.ativo || p.id === na.profissionalId).map(p => `
        <button class="${na.profissionalId === p.id ? "sel" : ""}" onclick="na.profissionalId='${p.id}';na.hora='';desenharNovoAgendamento()">
          <b><span class="dot" style="background:${p.cor};display:inline-block;vertical-align:-1px;margin-right:6px"></span>${esc(p.nome)}</b>
          <span>${esc(p.funcao)}${p.ativo ? "" : " — inativo"}</span></button>`).join("")}</div></div>
    <div class="field"><label>Dia</label>
      ${campoDataBR(na.data, `onchange="const iso=parseDataBR(this.value);if(!iso){toast('Data inválida — use dd/mm/aaaa');this.value=fmtDataBR(na.data);return;}na.data=iso;na.hora='';desenharNovoAgendamento()"`)}</div>
    <div class="field"><label>Horário livre</label>
      <div class="slots">${HORARIOS.map(h => {
        const ocupado = horarioOcupado(na.profissionalId, na.data, h, s.duracao, na.editandoId);
        return `<button class="slot ${na.hora === h ? "sel" : ""}" ${ocupado ? "disabled" : ""} onclick="na.hora='${h}';desenharNovoAgendamento()">${h}</button>`;
      }).join("")}</div></div>
    <button class="btn primary block" onclick="salvarAgendamento()">${na.editandoId ? "Salvar alterações" : "Agendar"} ${na.hora ? "às " + na.hora : ""}</button>`);
}
window.desenharNovoAgendamento = desenharNovoAgendamento;
window.escolherClienteAgendamento = clienteId => {
  na.clienteId = clienteId; na.sugerido = false;
  if (clienteId) {
    const ultimo = db.agendamentos.filter(a => a.clienteId === clienteId && a.status !== "cancelado")
      .sort((a, b) => (b.data + b.hora).localeCompare(a.data + a.hora))[0];
    if (ultimo) {
      if (db.servicos.some(x => x.id === ultimo.servicoId && x.ativo)) na.servicoId = ultimo.servicoId;
      if (db.profissionais.some(x => x.id === ultimo.profissionalId && x.ativo)) na.profissionalId = ultimo.profissionalId;
      na.hora = ""; na.sugerido = true;
    }
  }
  desenharNovoAgendamento();
};
window.salvarAgendamento = () => {
  let clienteId = $("#na-cliente").value, reconhecido = false;
  if (!clienteId) {
    const nome = $("#na-nome").value.trim(), tel = $("#na-tel").value.trim();
    if (!nome) return toast("Escolha um cliente ou digite o nome");
    // mesmo telefone de cliente já cadastrado = mesmo cliente (não duplica cadastro)
    const existente = soDigitos(tel).length >= 10
      ? db.clientes.find(c => soDigitos(c.telefone) === soDigitos(tel)) : null;
    if (existente) { clienteId = existente.id; reconhecido = true; }
    else {
      const novo = { id: uid(), nome, telefone: tel, faltas: 0, obs: "" };
      db.clientes.push(novo); clienteId = novo.id;
    }
  }
  if (!na.hora) return toast("Escolha um horário");
  if (horarioOcupado(na.profissionalId, na.data, na.hora, servDe(na.servicoId).duracao, na.editandoId))
    return toast("Esse horário já está ocupado para esse profissional — escolha outro");
  if (na.editandoId) {
    const a = db.agendamentos.find(x => x.id === na.editandoId);
    Object.assign(a, { clienteId, profissionalId: na.profissionalId, servicoId: na.servicoId, data: na.data, hora: na.hora });
  } else {
    db.agendamentos.push({ id: uid(), clienteId, profissionalId: na.profissionalId, servicoId: na.servicoId, data: na.data, hora: na.hora, status: "agendado", origem: "balcao", pagamento: "" });
  }
  dataAgenda = na.data;
  salvar(); fecharModal(); tela = "agenda"; render();
  toast((na.editandoId ? `✓ Agendamento atualizado: ${cliDe(clienteId).nome.split(" ")[0]} ${fmtDataCurta(na.data)} às ${na.hora}`
                       : `✓ Agendado: ${cliDe(clienteId).nome.split(" ")[0]} ${fmtDataCurta(na.data)} às ${na.hora}`)
        + (reconhecido ? " (cliente reconhecido pelo telefone — sem cadastro duplicado)" : ""));
};

/* lançamento gerado por outra ação não se edita/exclui direto no caixa:
   mostra a origem e leva à tela certa, para não quebrar caixa/comissão */
const ehAutomatico = e => !!e.agendamentoId || e.origem === "comissao" ||
  (e.tipo === "saida" && e.descricao.startsWith("Comissão — ")); // pagamentos antigos, sem marca de origem


/* ================= FILA "HOJE PRECISA DE VOCÊ" (Fase 1, regra, sem IA) =================
   O sistema monta a fila sozinho das telas que já existem, sem duplicar o
   mesmo fato: confirmar horário, fiado antigo/promessa vencida, comissão a
   pagar (saldo total) e buraco na agenda. Cada cartão: Aprovar / Editar /
   Ignorar (lembrar amanhã). WhatsApp é sempre manual, um a um: abrir a
   conversa registra a tentativa, nunca conta como enviado. Dinheiro só anda
   com confirmação manual (receber fiado / pagar comissão). */
let destaqueFiadoId = "";
function filaHoje() {
  const hoje = hojeISO(), amanha = hojeISO(1);
  Object.keys(db.adiados).forEach(k => { if (db.adiados[k] <= hoje) delete db.adiados[k]; });
  const itens = [];
  let aguardando = 0;
  // confirmar horários de hoje e amanhã ainda não confirmados
  db.agendamentos.filter(a => a.status === "agendado" && (a.data === hoje || a.data === amanha))
    .sort((a, b) => (a.data + a.hora).localeCompare(b.data + b.hora))
    .forEach(a => {
      if ((a.tentativas || []).includes(hoje)) { aguardando++; return; }
      const c = cliDe(a.clienteId), s = servDe(a.servicoId), p = profDe(a.profissionalId);
      itens.push({ chave: "confirmar:" + a.id, tipo: "confirmar", id: a.id,
        prio: a.data === hoje ? 20 : 40, rotulo: "Confirmar horário",
        titulo: `${c.nome} — ${a.data === hoje ? "hoje" : "amanhã"} às ${a.hora}`,
        detalhe: `${s.nome} com ${p.nome} • ${BRL(s.preco)}${c.faltas >= 2 ? " • já faltou " + c.faltas + "x, considere sinal" : ""}`,
        proxima: "Aprovar abre a confirmação pronta no WhatsApp (você confere e envia, um a um)." });
    });
  // fiado antigo (3+ dias) ou promessa vencida; promessa futura/tentativa de hoje aguardam
  db.caixa.filter(e => e.tipo === "entrada" && !e.recebido).forEach(e => {
    const idade = diasEntre(e.data, hoje);
    const promessaVencida = e.promessa && e.promessa <= hoje;
    if (e.promessa && e.promessa > hoje) { aguardando++; return; }
    if (!promessaVencida && idade < 3) return;
    if (!promessaVencida && (e.tentativas || []).includes(hoje)) { aguardando++; return; }
    const c = cliDe(e.clienteId);
    itens.push({ chave: "fiado:" + e.id, tipo: "fiado", id: e.id,
      prio: (promessaVencida ? 5 : 15) - Math.min(idade, 20) * 0.1, rotulo: "Fiado",
      titulo: `Cobrar ${c.nome} — ${BRL(e.valor)}`,
      detalhe: promessaVencida
        ? `${e.descricao} • promessa de ${fmtDataCurta(e.promessa)} venceu • fiado há ${idade} dias`
        : `${e.descricao} • fiado há ${idade} dias${e.tentativas.length ? " • cobrança preparada " + e.tentativas.length + "x" : ""}`,
      proxima: "Aprovar abre a cobrança pronta no WhatsApp (manual, um a um) e registra tentativa/promessa." });
  });
  // comissão: saldo TOTAL pendente do profissional (não só o período filtrado)
  db.profissionais.forEach(p => {
    const dele = db.caixa.filter(e => e.profissionalId === p.id && e.recebido && !e.comissaoPaga);
    const total = dele.reduce((t, e) => t + e.comissaoValor, 0);
    if (total <= 0) return;
    itens.push({ chave: "comissao:" + p.id, tipo: "comissao", id: p.id, prio: 30,
      rotulo: "Comissão",
      titulo: `Pagar comissão de ${p.nome} — ${BRL(total)}`,
      detalhe: `${dele.length} atendimento(s) • saldo total pendente`,
      proxima: "Aprovar mostra o total para você conferir e pagar; sai do caixa de hoje." });
  });
  // buraco na agenda: maior janela livre (hoje ainda aproveitável, senão amanhã)
  const buraco = maiorBuraco(hoje) || maiorBuraco(amanha);
  if (buraco) itens.push({ chave: `buraco:${buraco.profId}:${buraco.data}:${buraco.inicio}`,
    tipo: "buraco", id: buraco.profId, prio: 50, rotulo: "Agenda", buraco,
    titulo: `Buraco ${buraco.data === hoje ? "hoje" : "amanhã"}: ${profDe(buraco.profId).nome} livre ${buraco.inicio}–${buraco.fim}`,
    detalhe: "Janela livre dá para encaixar cliente ou remarcação.",
    proxima: "Aprovar já abre o agendamento nesse horário, preenchido." });
  const visiveis = itens.filter(i => !(db.adiados[i.chave] > hoje))
    .sort((a, b) => a.prio - b.prio);
  const adiados = itens.length - visiveis.length;
  return { itens: visiveis, adiados, aguardando };
}
function maiorBuraco(data) {
  const hoje = hojeISO();
  const agoraMin = data === hoje
    ? new Date().getHours() * 60 + new Date().getMinutes() : 0;
  const janelas = [[8 * 60, 12 * 60], [13 * 60, 18 * 60 + 30]];
  const minHora = m => String(Math.floor(m / 60)).padStart(2, "0") + ":" + String(m % 60).padStart(2, "0");
  let melhor = null;
  db.profissionais.filter(p => p.ativo).forEach(p => {
    const ocupados = db.agendamentos
      .filter(a => a.profissionalId === p.id && a.data === data && !["cancelado", "faltou"].includes(a.status))
      .map(a => { const [h, m] = a.hora.split(":").map(Number); const ini = h * 60 + m; return [ini, ini + servDe(a.servicoId).duracao]; })
      .sort((a, b) => a[0] - b[0]);
    janelas.forEach(([jIni, jFim]) => {
      let cursor = Math.max(jIni, agoraMin);
      ocupados.concat([[jFim, jFim]]).forEach(([oIni, oFim]) => {
        if (oIni > cursor && oIni - cursor >= 60) {
          // início encaixável nos horários de 30 em 30 min da agenda
          const inicioSlot = Math.ceil(cursor / 30) * 30;
          if (oIni - inicioSlot >= 45 && (!melhor || oIni - inicioSlot > melhor.tamanho))
            melhor = { profId: p.id, data, inicio: minHora(inicioSlot), fim: minHora(Math.min(oIni, jFim)), tamanho: oIni - inicioSlot };
        }
        cursor = Math.max(cursor, oFim);
      });
    });
  });
  return melhor;
}
function cartaoFila(i) {
  return `<div class="fila-item">
    <div class="row"><span class="badge b-fila">${i.rotulo}</span><b class="grow">${esc(i.titulo)}</b></div>
    <div class="small muted" style="margin-top:4px">${esc(i.detalhe)}</div>
    <div class="small fila-proxima">Próxima ação: ${esc(i.proxima)}</div>
    <div class="fila-actions">
      <button class="btn primary" onclick="filaAprovar('${i.chave}')">Aprovar</button>
      <button class="btn" onclick="filaEditar('${i.chave}')">Editar</button>
      <button class="btn ghost" onclick="filaIgnorar('${i.chave}')">Ignorar</button>
    </div></div>`;
}
function filaHojeHtml() {
  const { itens, adiados, aguardando } = filaHoje();
  // essenciais primeiro sem esconder tipo nenhum: um cartão de cada tipo
  // entra nos 5 principais (o buraco não some atrás de 3 comissões)
  const principais = [], vistos = new Set();
  itens.forEach(i => { if (principais.length < 5 && !vistos.has(i.tipo)) { principais.push(i); vistos.add(i.tipo); } });
  itens.forEach(i => { if (principais.length < 5 && !principais.includes(i)) principais.push(i); });
  principais.sort((a, b) => a.prio - b.prio);
  const resto = itens.filter(i => !principais.includes(i));
  return `<div class="card fila">
    <div class="row"><b class="grow" style="font-size:16px">Hoje precisa de você</b>
      <span class="badge ${itens.length ? "b-fiado" : "b-confirmado"}">${itens.length ? itens.length + " decisão(ões)" : "tudo conferido ✓"}</span></div>
    <div class="fila-atalhos">
      <button class="btn small" onclick="irPara('caixa')">Caixa / fiado</button>
      <button class="btn small" onclick="irPara('comissoes')">Comissões</button>
    </div>
    ${itens.length ? principais.map(cartaoFila).join("") : '<p class="small muted" style="margin:8px 0 0">Nada esperando decisão agora. A fila monta sozinha quando houver horário para confirmar, fiado antigo, comissão ou buraco na agenda.</p>'}
    ${resto.length ? `<details class="more"><summary>ver detalhes (${resto.length} decisão(ões) a mais)</summary>${resto.map(cartaoFila).join("")}</details>` : ""}
    ${aguardando ? `<p class="small muted" style="margin:10px 0 0">${aguardando} aguardando resposta/promessa — não cobro de novo hoje.</p>` : ""}
    ${adiados ? `<p class="small muted" style="margin:6px 0 0">${adiados} ignorado(s) por hoje, lembro amanhã. <button class="linklike" onclick="filaMostrarAdiados()">Mostrar de novo</button></p>` : ""}
  </div>`;
}
window.filaIgnorar = chave => {
  db.adiados[chave] = hojeISO(1); salvar(); render();
  toast("Ignorado por hoje — o cartão volta amanhã.");
};
window.filaMostrarAdiados = () => { db.adiados = {}; salvar(); render(); };
window.registrarTentativaSilenciosa = (tipo, id) => {
  const rec = tipo === "ag" ? db.agendamentos.find(a => a.id === id) : db.caixa.find(e => e.id === id);
  if (rec && !(rec.tentativas || []).includes(hojeISO())) { rec.tentativas = [...(rec.tentativas || []), hojeISO()]; salvar(); }
};
function itemDaFila(chave) { return filaHoje().itens.find(i => i.chave === chave); }
window.filaEditar = chave => {
  const i = itemDaFila(chave); if (!i) return render();
  if (i.tipo === "confirmar") return editarAgendamento(i.id);
  if (i.tipo === "fiado") {
    const e = db.caixa.find(x => x.id === i.id);
    destaqueFiadoId = i.id; dataCaixa = hojeISO(); tela = "caixa"; render();
    setTimeout(() => document.getElementById("fiado-" + i.id)?.scrollIntoView({ block: "center" }), 60);
    return;
  }
  if (i.tipo === "comissao") return irPara("comissoes");
  if (i.tipo === "buraco") return verNaAgenda(i.buraco.data);
};
window.filaAprovar = chave => {
  const i = itemDaFila(chave); if (!i) return render();
  if (i.tipo === "buraco") {
    na = { editandoId: "", clienteId: "", profissionalId: i.buraco.profId,
      servicoId: db.servicos.find(s => s.ativo)?.id || "", data: i.buraco.data,
      hora: i.buraco.inicio, nome: "", tel: "" };
    return desenharNovoAgendamento();
  }
  if (i.tipo === "confirmar") {
    const a = db.agendamentos.find(x => x.id === i.id);
    const c = cliDe(a.clienteId), s = servDe(a.servicoId), p = profDe(a.profissionalId);
    const texto = `Olá, ${c.nome.split(" ")[0]}! Aqui é do ${db.negocio.nome}. Confirmando seu horário: ${s.nome} ${a.data === hojeISO() ? "hoje" : "amanhã"} às ${a.hora} com ${p.nome}. Podemos confirmar?`;
    abrirModal(`<button class="close" onclick="fecharModal()">✕</button>
      <h2>Confirmar horário</h2><p class="sub">${esc(c.nome)} • ${esc(s.nome)} ${a.data === hojeISO() ? "hoje" : "amanhã"} às ${a.hora}</p>
      <div class="field"><label>Mensagem pronta (pode editar)</label>
        <textarea id="fila-texto" oninput="atualizarWaFila('${c.telefone}')">${esc(texto)}</textarea>
        <div class="hint">Abrir o WhatsApp não envia nada: você confere e envia, um a um. A tentativa fica registrada e o cartão só volta amanhã se não houver resposta.</div></div>
      <a id="fila-wa" class="btn btn-wa block" style="text-decoration:none;margin-bottom:10px" target="_blank" rel="noopener"
        onclick="registrarTentativaFila('ag','${a.id}')" href="${waLink(c.telefone, texto)}">Abrir WhatsApp (envio manual)</a>
      <button class="btn primary block" onclick="mudarStatus('${a.id}','confirmado');fecharModal()">Cliente respondeu — confirmar horário</button>`);
    return;
  }
  if (i.tipo === "fiado") {
    const e = db.caixa.find(x => x.id === i.id);
    const c = cliDe(e.clienteId), idade = diasEntre(e.data, hojeISO());
    const texto = e.promessa && e.promessa <= hojeISO()
      ? `Olá, ${c.nome.split(" ")[0]}! Aqui é do ${db.negocio.nome}. Você tinha combinado de pagar ${BRL(e.valor)} (${e.descricao.split(" — ")[0]}) até ${fmtDataCurta(e.promessa)} e ainda consta em aberto aqui. Consegue regularizar hoje no Pix? Se já pagou, me avisa que confiro. Obrigado!`
      : idade >= 15
      ? `Olá, ${c.nome.split(" ")[0]}! Aqui é do ${db.negocio.nome}. O valor de ${BRL(e.valor)} (${e.descricao.split(" — ")[0]}, dia ${fmtDataCurta(e.data)}) segue em aberto. Consegue pagar hoje no Pix ou me dizer uma data certa? Obrigado!`
      : `Olá, ${c.nome.split(" ")[0]}! Aqui é do ${db.negocio.nome}. Passando para lembrar do valor em aberto de ${BRL(e.valor)} (${e.descricao.split(" — ")[0]}, dia ${fmtDataCurta(e.data)}). Quando puder, pode pagar no Pix. Obrigado!`;
    abrirModal(`<button class="close" onclick="fecharModal()">✕</button>
      <h2>Cobrar fiado</h2><p class="sub">${esc(c.nome)} • ${BRL(e.valor)} • há ${idade} dias${e.tentativas.length ? " • cobrança preparada " + e.tentativas.length + "x" : ""}</p>
      <div class="field"><label>Mensagem pronta (pode editar)</label>
        <textarea id="fila-texto" oninput="atualizarWaFila('${c.telefone}')">${esc(texto)}</textarea>
        <div class="hint">Envio manual, um a um, no seu WhatsApp. Abrir registra a tentativa — não marca como enviado nem como pago.</div></div>
      <a id="fila-wa" class="btn btn-wa block" style="text-decoration:none;margin-bottom:12px" target="_blank" rel="noopener"
        onclick="registrarTentativaFila('fiado','${e.id}')" href="${waLink(c.telefone, texto)}">Abrir WhatsApp (envio manual)</a>
      <div class="field"><label>Cliente prometeu pagar em</label>
        <div class="row" style="gap:10px">${campoDataBR(hojeISO(3), 'id="fila-promessa" style="flex:1"')}
        <button class="btn navy" onclick="salvarPromessaFiado('${e.id}')">Salvar promessa</button></div>
        <div class="hint">Com promessa salva, o cartão some até a data — e volta se vencer sem pagamento.</div></div>
      <button class="btn primary block" onclick="receberFiado('${e.id}')">Cliente pagou — registrar recebimento</button>`);
    return;
  }
  if (i.tipo === "comissao") {
    const p = profDe(i.id);
    const dele = db.caixa.filter(e => e.profissionalId === p.id && e.recebido && !e.comissaoPaga);
    const total = dele.reduce((t, e) => t + e.comissaoValor, 0);
    abrirModal(`<button class="close" onclick="fecharModal()">✕</button>
      <h2>Pagar comissão</h2>
      <p class="sub">${esc(p.nome)} • saldo total pendente: <b>${BRL(total)}</b> (${dele.length} atendimento(s) recebido(s), não só o período)</p>
      <div class="field"><label>Forma de pagamento</label>
        <select id="fila-comissao-forma">${["Pix", "Dinheiro", "Cartão"].map(f => `<option>${f}</option>`).join("")}</select>
        <div class="hint">Sai do caixa de hoje como despesa e as comissões ficam marcadas como pagas. Depois de pago, esses atendimentos não podem mais ser excluídos/estornados.</div></div>
      <button class="btn primary block" onclick="pagarComissaoTotal('${p.id}')">Pagar ${BRL(total)} agora</button>
      <button class="btn block" style="margin-top:10px" onclick="fecharModal();irPara('comissoes')">Ver detalhe em Comissões</button>`);
  }
};
window.atualizarWaFila = telefone => {
  const a = $("#fila-wa"); if (a) a.href = waLink(telefone, $("#fila-texto").value);
};
window.registrarTentativaFila = (tipo, id) => {
  registrarTentativaSilenciosa(tipo, id);
  setTimeout(() => { fecharModal(); render();
    toast("Tentativa registrada — aguardando resposta. Se não responder, o cartão volta amanhã."); }, 80);
};
window.salvarPromessaFiado = id => {
  const e = db.caixa.find(x => x.id === id), data = parseDataBR($("#fila-promessa").value);
  if (!e || !data) return toast("Data inválida — use dd/mm/aaaa");
  if (data <= hojeISO()) return toast("A promessa precisa ser uma data futura — se é para hoje, cobre agora");
  e.promessa = data; salvar(); fecharModal(); render();
  toast(`Promessa registrada para ${fmtDataCurta(data)}. Próxima ação: cobrar nessa data se não pagar.`);
};
window.pagarComissaoTotal = profId => {
  const p = profDe(profId), forma = $("#fila-comissao-forma")?.value || "Pix";
  const dele = db.caixa.filter(e => e.profissionalId === profId && e.recebido && !e.comissaoPaga);
  const total = dele.reduce((t, e) => t + e.comissaoValor, 0);
  if (total <= 0) return fecharModal(), render();
  dele.forEach(e => e.comissaoPaga = true);
  db.caixa.push({ id: uid(), data: hojeISO(), tipo: "saida", descricao: "Comissão — " + p.nome,
    valor: +total.toFixed(2), forma, agendamentoId: "", profissionalId: "", comissaoValor: 0,
    comissaoPaga: true, clienteId: "", recebido: true, origem: "comissao", tentativas: [], promessa: "" });
  salvar(); fecharModal(); render();
  toast(`✓ ${BRL(total)} de comissão pago para ${p.nome.split(" ")[0]} (${forma}) — saiu do caixa de hoje`);
};

/* ================= CAIXA ================= */
function telaCaixa() {
  const doDia = db.caixa.filter(e => e.data === dataCaixa).sort((a, b) => a.id.localeCompare(b.id));
  const entradas = doDia.filter(e => e.tipo === "entrada" && e.recebido).reduce((s, e) => s + e.valor, 0);
  const saidas = doDia.filter(e => e.tipo === "saida").reduce((s, e) => s + e.valor, 0);
  const aReceber = db.caixa.filter(e => e.tipo === "entrada" && !e.recebido);
  const porForma = {};
  doDia.filter(e => e.tipo === "entrada" && e.recebido).forEach(e => porForma[e.forma] = (porForma[e.forma] || 0) + e.valor);
  const comissoesDia = doDia.filter(e => e.recebido && !e.comissaoPaga).reduce((s, e) => s + e.comissaoValor, 0);
  const titulo = dataCaixa === hojeISO() ? "Hoje" : fmtData(dataCaixa);
  return `
    <h1 class="page">Caixa do dia</h1><p class="sub">${titulo} • tudo que entrou e saiu</p>
    <div class="datebar">
      <button class="nav" onclick="mudarDataCaixa(-1)" aria-label="Dia anterior">‹</button>
      <div class="label"><b>${fmtData(dataCaixa)}</b><span>${doDia.length} lançamento(s)</span></div>
      <button class="nav" onclick="mudarDataCaixa(1)" aria-label="Próximo dia">›</button>
    </div>
    <div class="summary">
      <div class="box"><span>Entrou</span><b class="money pos">${BRL(entradas)}</b></div>
      <div class="box"><span>Saiu</span><b class="money neg">${BRL(saidas)}</b></div>
      <div class="box"><span>Saldo do dia</span><b class="money">${BRL(entradas - saidas)}</b></div>
    </div>
    <div class="row" style="gap:10px;margin-bottom:14px">
      <button class="btn navy grow" onclick="lancamentoManual('entrada')">+ Recebimento</button>
      <button class="btn grow" onclick="lancamentoManual('saida')">− Despesa</button>
    </div>
    ${aReceber.length ? `<div class="section-title">A receber (fiado) — ${BRL(aReceber.reduce((s, e) => s + e.valor, 0))}</div>
      <div class="card">${aReceber.map(e => {
        const c = cliDe(e.clienteId);
        const msg = `Olá, ${c.nome.split(" ")[0]}! Aqui é do ${db.negocio.nome}. Passando para lembrar do valor em aberto de ${BRL(e.valor)} (${e.descricao.split(" — ")[0]}, dia ${fmtDataCurta(e.data)}). Quando puder, pode pagar no Pix. Obrigado!`;
        return `<div class="list-item ${destaqueFiadoId === e.id ? "destaque" : ""}" id="fiado-${e.id}"><div class="grow">
            <div class="bold">${esc(c.nome)} <span class="badge b-fiado">fiado</span></div>
            ${e.promessa ? `<div class="small" style="color:var(--amber);font-weight:700">Promessa de pagamento: ${fmtDataCurta(e.promessa)}${e.promessa <= hojeISO() ? " (vencida)" : ""}</div>` : ""}
            ${e.tentativas && e.tentativas.length ? `<div class="small muted">Cobrança preparada ${e.tentativas.length}x • última em ${fmtDataCurta(e.tentativas[e.tentativas.length - 1])} (envio manual no WhatsApp)</div>` : ""}
            <div class="small muted">${esc(e.descricao)} • ${fmtDataCurta(e.data)} • veio do atendimento concluído</div></div>
          <b class="money">${BRL(e.valor)}</b>
          <div class="item-actions">
            <a class="btn btn-wa small" style="text-decoration:none" target="_blank" rel="noopener" onclick="registrarTentativaSilenciosa('fiado','${e.id}')" href="${waLink(c.telefone, msg)}">Cobrar</a>
            <button class="btn small" onclick="receberFiado('${e.id}')">Recebi</button>
            ${e.agendamentoId ? `<button class="btn small ghost" onclick="verNaAgenda('${e.data}')">Ver agendamento</button>` : ""}
          </div>
        </div>`; }).join("")}
        <p class="small muted" style="margin:10px 0 0">A mensagem vai pronta, você confere e envia uma a uma pelo seu WhatsApp.</p></div>` : ""}
    <div class="section-title">Lançamentos</div>
    <div class="card">${doDia.length ? doDia.map(e => `
      <div class="list-item"><div class="grow">
          <div class="bold">${esc(e.descricao)} ${!e.recebido ? '<span class="badge b-fiado">fiado</span>' : ""}${ehAutomatico(e) ? ' <span class="badge b-auto">automático</span>' : ""}</div>
          <div class="small muted">${esc(e.forma)}${e.profissionalId ? " • " + esc(profDe(e.profissionalId).nome) : ""}${e.comissaoValor && e.recebido ? " • comissão " + BRL(e.comissaoValor) + (e.comissaoPaga ? " (paga)" : "") : ""}${e.agendamentoId ? " • veio do atendimento concluído" : e.origem === "comissao" || (e.tipo === "saida" && e.descricao.startsWith("Comissão — ")) ? " • veio do pagamento em Comissões" : ""}</div></div>
        <b class="money ${e.tipo === "entrada" ? "pos" : "neg"}">${e.tipo === "entrada" ? "+" : "−"} ${BRL(e.valor)}</b>
        <div class="item-actions">
        ${e.agendamentoId ? `<button class="btn small ghost" onclick="verNaAgenda('${e.data}')">Ver agendamento</button>`
          : ehAutomatico(e) ? `<button class="btn small ghost" onclick="irPara('comissoes')">Ver comissões</button>`
          : `<button class="btn small" onclick="editarLancamento('${e.id}')">✎ Editar</button>
             <button class="btn small danger-soft" onclick="excluirLancamento('${e.id}')">Excluir</button>`}
        </div>
      </div>`).join("") : '<div class="empty"><b>Nada lançado neste dia</b>Conclua um atendimento na Agenda ou lance manualmente.</div>'}
      <p class="small muted" style="margin:10px 0 0">Lançamento <b>automático</b> (de atendimento concluído ou de comissão paga) não se edita nem exclui aqui, para não quebrar a conta: toque em “Ver agendamento” e exclua lá, que o caixa e a comissão estornam juntos. Lançamento manual você edita e exclui na própria linha.</p>
    </div>
    <div class="section-title">Fechamento do dia</div>
    <div class="card">
      ${Object.keys(porForma).length ? Object.entries(porForma).map(([f, v]) =>
        `<div class="list-item"><span class="grow">Recebido em ${esc(f)}</span><b class="money">${BRL(v)}</b></div>`).join("")
        : '<div class="list-item"><span class="grow muted">Nenhum recebimento ainda</span></div>'}
      <div class="list-item"><span class="grow">Despesas do dia</span><b class="money neg">− ${BRL(saidas)}</b></div>
      <div class="list-item"><span class="grow">Comissões geradas (a pagar)</span><b class="money">${BRL(comissoesDia)}</b></div>
      <div class="list-item"><span class="grow bold">Saldo do dia</span><b class="money" style="font-size:18px">${BRL(entradas - saidas)}</b></div>
      <p class="small muted" style="margin:10px 0 0">O saldo é o que entrou menos o que saiu. As comissões são pagas em Comissões, quando você decidir.</p>
      <button class="btn navy block" style="margin-top:12px" onclick="irPara('relatorios')">Relatório do período (PDF / Excel)</button>
    </div>`;
}
window.mudarDataCaixa = n => { dataCaixa = addDias(dataCaixa, n); render(); };
let fiadoId = null, fiadoForma = "Pix";
window.receberFiado = id => {
  const e = db.caixa.find(x => x.id === id); if (!e) return;
  fiadoId = id; fiadoForma = "Pix";
  abrirModal(`<button class="close" onclick="fecharModal()">✕</button>
    <h2>Receber fiado</h2>
    <p class="sub">${esc(cliDe(e.clienteId).nome)} • ${BRL(e.valor)} (${esc(e.descricao)})</p>
    <div class="field"><label>Como o cliente pagou?</label>
      <div class="paymethods" style="grid-template-columns:repeat(3,1fr)" id="fiado-formas">
        ${["Pix", "Cartão", "Dinheiro"].map(f =>
          `<button class="${f === "Pix" ? "sel" : ""}" onclick="fiadoForma='${f}';document.querySelectorAll('#fiado-formas button').forEach(b=>b.classList.toggle('sel',b.textContent==='${f}'))">${f}</button>`).join("")}
      </div>
      <div class="hint">Entra no caixa de hoje e a comissão de ${esc(profDe(e.profissionalId).nome)} (${BRL(e.comissaoValor)}) passa a contar a partir de agora.</div>
    </div>
    <button class="btn primary block" onclick="confirmarRecebimentoFiado()">Confirmar recebimento</button>`);
};
window.confirmarRecebimentoFiado = () => {
  const e = db.caixa.find(x => x.id === fiadoId); if (!e) return;
  e.recebido = true; e.forma = fiadoForma; e.data = hojeISO();
  const a = db.agendamentos.find(x => x.id === e.agendamentoId);
  if (a) a.pagamento = fiadoForma;
  salvar(); fecharModal(); render(); toast(`✓ ${BRL(e.valor)} recebido de ${cliDe(e.clienteId).nome.split(" ")[0]} (${fiadoForma})`);
};
window.excluirLancamento = id => {
  const e = db.caixa.find(x => x.id === id); if (!e) return;
  if (ehAutomatico(e)) return toast("Lançamento automático não se exclui aqui — exclua o agendamento na Agenda, que estorna tudo junto");
  if (!confirm(`Excluir o lançamento "${e.descricao}" de ${BRL(e.valor)} (${fmtDataCurta(e.data)})?\n\nO ${e.tipo === "entrada" ? "entrou" : "saiu"} e o saldo do dia mudam na hora.`)) return false;
  db.caixa = db.caixa.filter(x => x.id !== id);
  salvar(); render(); toast("Lançamento excluído"); return true;
};
let lancTipo = "entrada", lancEditId = "";
window.lancamentoManual = tipo => { lancTipo = tipo; lancEditId = ""; desenharLancamento(null); };
window.editarLancamento = id => {
  const e = db.caixa.find(x => x.id === id); if (!e) return;
  if (ehAutomatico(e)) return toast("Lançamento automático não se edita aqui — veja a origem na linha");
  lancTipo = e.tipo; lancEditId = id; desenharLancamento(e);
};
function desenharLancamento(e) {
  abrirModal(`<button class="close" onclick="fecharModal()">✕</button>
    <h2>${e ? "Editar lançamento" : lancTipo === "entrada" ? "Novo recebimento" : "Nova despesa"}</h2>
    <p class="sub">${lancTipo === "entrada" ? "Venda avulsa, produto, sinal…" : "Produto, conta, taxa…"}</p>
    <div class="field"><label>Descrição</label><input id="lm-desc" placeholder="${lancTipo === "entrada" ? "Ex.: venda de shampoo" : "Ex.: produtos de limpeza"}" value="${e ? esc(e.descricao) : ""}"></div>
    <div class="grid2">
      <div class="field"><label>Valor (R$)</label><input id="lm-valor" type="number" inputmode="decimal" step="0.01" min="0" value="${e ? e.valor.toFixed(2) : ""}"></div>
      <div class="field"><label>Forma</label><select id="lm-forma">${["Pix", "Cartão", "Dinheiro"].map(f => `<option ${e && e.forma === f ? "selected" : ""}>${f}</option>`).join("")}</select></div>
    </div>
    <div class="field"><label>Data</label>${campoDataBR(e ? e.data : dataCaixa, 'id="lm-data"')}</div>
    <button class="btn primary block" onclick="salvarLancamento()">${e ? "Salvar alterações" : "Lançar no caixa"}</button>
    ${e ? `<button class="btn danger block" style="margin-top:10px" onclick="if(excluirLancamento('${e.id}'))fecharModal()">Excluir lançamento</button>` : ""}`);
}
window.salvarLancamento = () => {
  const desc = $("#lm-desc").value.trim(), valor = parseFloat($("#lm-valor").value) || 0, data = parseDataBR($("#lm-data").value);
  if (!desc || valor <= 0) return toast("Preencha descrição e valor");
  if (!data) return toast("Data inválida — use dd/mm/aaaa");
  if (lancEditId) Object.assign(db.caixa.find(x => x.id === lancEditId), { descricao: desc, valor, forma: $("#lm-forma").value, data });
  else db.caixa.push({ id: uid(), data, tipo: lancTipo, descricao: desc, valor, forma: $("#lm-forma").value, agendamentoId: "", profissionalId: "", comissaoValor: 0, comissaoPaga: true, clienteId: "", recebido: true });
  dataCaixa = data;
  salvar(); fecharModal(); render(); toast(lancEditId ? "✓ Lançamento atualizado" : "✓ Lançado no caixa");
};

/* ================= CLIENTES ================= */
function telaClientes() {
  const q = buscaCliente.toLowerCase();
  const lista = db.clientes.filter(c => c.nome.toLowerCase().includes(q)).sort((a, b) => a.nome.localeCompare(b.nome));
  return `
    <div class="row"><div class="grow"><h1 class="page">Clientes</h1><p class="sub">${db.clientes.length} cadastrado(s) • faltas ficam registradas</p></div><button class="btn primary" onclick="novoCliente()">+ Cliente</button></div>
    <input class="search" placeholder="Buscar pelo nome…" value="${esc(buscaCliente)}"
      oninput="buscaCliente=this.value;render();const i=document.querySelector('.search');i.focus();i.setSelectionRange(i.value.length,i.value.length)">
    <div class="card">${lista.length ? lista.map(c => {
      const atend = db.agendamentos.filter(a => a.clienteId === c.id && a.status === "concluido").length;
      return `<div class="list-item" onclick="detalheCliente('${c.id}')" style="cursor:pointer">
        <div class="avatar" style="background:var(--navy2)">${esc(c.nome.trim()[0] || "?").toUpperCase()}</div>
        <div class="grow"><div class="bold">${esc(c.nome)}</div>
          <div class="small muted">${esc(c.telefone || "sem telefone")} • ${atend} atendimento(s)</div></div>
        ${c.faltas ? `<span class="badge ${c.faltas >= 2 ? "b-faltou" : "b-fiado"}">${c.faltas} falta(s)</span>` : ""}
        <span class="muted">›</span>
        <div class="item-actions">
          <button class="btn small" onclick="event.stopPropagation();editarCliente('${c.id}')">✎ Editar</button>
          <button class="btn small danger-soft" onclick="event.stopPropagation();excluirCliente('${c.id}')">Excluir</button>
        </div></div>`;
    }).join("") : '<div class="empty"><b>Nenhum cliente encontrado</b></div>'}</div>`;
}
window.novoCliente = () => desenharCliente(null);
window.editarCliente = id => desenharCliente(db.clientes.find(c => c.id === id) || null);
function desenharCliente(c) {
  abrirModal(`<button class="close" onclick="fecharModal()">✕</button>
    <h2>${c ? "Editar cliente" : "Novo cliente"}</h2><p class="sub">Só nome e WhatsApp já bastam.${c && c.faltas ? ` Faltas registradas: ${c.faltas} (não mudam ao editar).` : ""}</p>
    <div class="field"><label>Nome</label><input id="nc-nome" placeholder="Nome completo" value="${c ? esc(c.nome) : ""}"></div>
    <div class="field"><label>WhatsApp</label><input id="nc-tel" inputmode="tel" placeholder="(11) 9...." value="${c ? esc(c.telefone) : ""}"></div>
    <div class="field"><label>Observação (opcional)</label><input id="nc-obs" placeholder="Ex.: prefere sábado" value="${c ? esc(c.obs || "") : ""}"></div>
    <button class="btn primary block" onclick="salvarCliente('${c ? c.id : ""}')">${c ? "Salvar alterações" : "Salvar cliente"}</button>
    ${c ? `<button class="btn danger block" style="margin-top:10px" onclick="excluirCliente('${c.id}')">Excluir cliente</button>` : ""}`);
}
window.salvarCliente = id => {
  const nome = $("#nc-nome").value.trim();
  if (!nome) return toast("Digite o nome do cliente");
  if (id) Object.assign(db.clientes.find(c => c.id === id), { nome, telefone: $("#nc-tel").value.trim(), obs: $("#nc-obs").value.trim() });
  else db.clientes.push({ id: uid(), nome, telefone: $("#nc-tel").value.trim(), faltas: 0, obs: $("#nc-obs").value.trim() });
  salvar(); fecharModal(); render(); toast(id ? "✓ Cliente atualizado" : "✓ Cliente salvo");
};
window.excluirCliente = id => {
  const c = db.clientes.find(x => x.id === id); if (!c) return;
  const fiado = db.caixa.filter(e => e.clienteId === id && !e.recebido);
  if (fiado.length) return alert(`${c.nome} tem ${BRL(fiado.reduce((t, e) => t + e.valor, 0))} de fiado em aberto. Receba ou estorne o atendimento na Agenda antes de excluir o cadastro — senão a cobrança perde o cliente.`);
  const ags = db.agendamentos.filter(a => a.clienteId === id && a.status !== "cancelado");
  const futuros = ags.filter(a => ["agendado", "confirmado"].includes(a.status));
  if (ags.length) return alert(`${c.nome} tem ${ags.length} agendamento(s) no histórico${futuros.length ? ` (${futuros.length} ainda por fazer)` : ""}. Excluir o cadastro apagaria esse histórico e deixaria o caixa sem dono. Caminho certo: exclua os agendamentos na Agenda (os concluídos estornam caixa e comissão) e depois exclua o cliente. Para só corrigir nome/telefone, use Editar.`);
  if (!confirm(`Excluir o cadastro de ${c.nome}? Ele não tem agendamentos nem fiado; sai da lista de clientes de vez.`)) return;
  db.clientes = db.clientes.filter(x => x.id !== id);
  db.agendamentos = db.agendamentos.filter(a => a.clienteId !== id); // só cancelados restam aqui
  salvar(); fecharModal(); render(); toast("Cliente excluído");
};
window.detalheCliente = id => {
  const c = cliDe(id);
  const hist = db.agendamentos.filter(a => a.clienteId === id).sort((a, b) => (b.data + b.hora).localeCompare(a.data + a.hora));
  const gasto = db.caixa.filter(e => e.clienteId === id && e.tipo === "entrada" && e.recebido).reduce((s, e) => s + e.valor, 0);
  const aberto = db.caixa.filter(e => e.clienteId === id && !e.recebido).reduce((s, e) => s + e.valor, 0);
  abrirModal(`<button class="close" onclick="fecharModal()">✕</button>
    <h2>${esc(c.nome)}</h2>
    <p class="sub">${esc(c.telefone || "sem telefone")}${c.obs ? " • " + esc(c.obs) : ""}</p>
    <div class="summary" style="grid-template-columns:repeat(3,1fr)">
      <div class="box"><span>Atendimentos</span><b>${hist.filter(a => a.status === "concluido").length}</b></div>
      <div class="box"><span>Já gastou</span><b class="money">${BRL(gasto)}</b></div>
      <div class="box"><span>Faltas</span><b>${c.faltas || 0}</b></div>
    </div>
    ${aberto ? `<p class="small" style="color:var(--amber);font-weight:700">Tem ${BRL(aberto)} em aberto (fiado) — cobre em Caixa › A receber.</p>` : ""}
    ${c.telefone ? `<a class="btn btn-wa block" style="text-decoration:none;margin-bottom:10px" target="_blank" rel="noopener"
      href="${waLink(c.telefone, `Olá, ${c.nome.split(" ")[0]}! Aqui é do ${db.negocio.nome}.`)}">Chamar no WhatsApp</a>` : ""}
    <div class="row" style="gap:10px;margin-bottom:14px">
      <button class="btn grow" onclick="editarCliente('${c.id}')">✎ Editar cliente</button>
      <button class="btn danger grow" onclick="excluirCliente('${c.id}')">Excluir</button>
    </div>
    <div class="section-title">Histórico</div>
    ${hist.length ? hist.map(a => `<div class="list-item">
        <div class="grow"><div class="bold">${esc(servDe(a.servicoId).nome)} com ${esc(profDe(a.profissionalId).nome)}</div>
        <div class="small muted">${fmtDataCurta(a.data)} às ${a.hora}</div></div>
        <span class="badge b-${a.status}">${STATUS[a.status]}</span>
        <button class="btn small ghost" onclick="verNaAgenda('${a.data}')">Ver na agenda</button></div>`).join("")
      : '<p class="muted small">Nenhum atendimento ainda.</p>'}`);
};

/* ================= COMISSÕES ================= */
function inicioPeriodo() {
  const hoje = hojeISO();
  if (periodoComissao === "hoje") return hoje;
  if (periodoComissao === "semana") return addDias(hoje, -6);
  return hoje.slice(0, 8) + "01";
}
function telaComissoes() {
  const ini = inicioPeriodo();
  const lanc = db.caixa.filter(e => e.profissionalId && e.recebido && e.data >= ini);
  const concluidosPeriodo = db.agendamentos.filter(a => a.status === "concluido" && a.data >= ini).length;
  const fiadoPeriodo = db.caixa.filter(e => e.profissionalId && !e.recebido && e.data >= ini).length;
  const totalPagar = lanc.filter(e => !e.comissaoPaga).reduce((s, e) => s + e.comissaoValor, 0);
  return `
    <h1 class="page">Comissões</h1><p class="sub">Comissão só conta quando o cliente paga — fiado em aberto fica fora até receber</p>
    <div class="chips">${[["hoje", "Hoje"], ["semana", "7 dias"], ["mes", "Este mês"]]
      .map(([id, nome]) => `<button class="chip ${periodoComissao === id ? "active" : ""}" onclick="periodoComissao='${id}';render()">${nome}</button>`).join("")}</div>
    <div class="summary" style="grid-template-columns:1fr 1fr">
      <div class="box"><span>A pagar no período</span><b class="money">${BRL(totalPagar)}</b></div>
      <div class="box"><span>Atendimentos recebidos</span><b>${lanc.length}</b></div>
    </div>
    <p class="small muted" style="margin:-4px 0 12px">No período: ${concluidosPeriodo} atendimento(s) concluído(s) — ${lanc.length} recebido(s), com comissão${fiadoPeriodo ? `, e ${fiadoPeriodo} em fiado aberto, ainda sem comissão` : ""}. Relatórios mostra os concluídos; aqui, só os recebidos.</p>
    ${db.profissionais.filter(p => p.ativo || lanc.some(e => e.profissionalId === p.id)).map(p => {
      const dele = lanc.filter(e => e.profissionalId === p.id);
      const aPagar = dele.filter(e => !e.comissaoPaga).reduce((s, e) => s + e.comissaoValor, 0);
      const pago = dele.filter(e => e.comissaoPaga).reduce((s, e) => s + e.comissaoValor, 0);
      const faturado = dele.reduce((s, e) => s + e.valor, 0);
      return `<div class="card">
        <div class="row"><span class="dot" style="background:${p.cor};width:14px;height:14px"></span>
          <div class="grow"><div class="bold">${esc(p.nome)}</div>
          <div class="small muted">${esc(p.funcao)} • ${p.comissao}% • faturou ${BRL(faturado)}${p.ativo ? "" : " • inativo"}</div></div>
          <div style="text-align:right"><div class="small muted">a pagar</div><b class="money" style="font-size:18px">${BRL(aPagar)}</b></div></div>
        ${pago ? `<div class="small muted" style="margin-top:6px">Já pago no período: ${BRL(pago)}</div>` : ""}
        <details class="more"><summary>ver detalhes (${dele.length} atendimento(s) recebido(s))</summary>
          ${dele.length ? dele.slice().reverse().map(e => `<div class="list-item">
            <div class="grow"><div>${esc(e.descricao)}</div><div class="small muted">${fmtDataCurta(e.data)} • ${esc(e.forma)}${e.comissaoPaga ? " • comissão paga" : ""} • veio do atendimento concluído</div></div>
            <span class="money">${BRL(e.valor)}</span><b class="money pos">${BRL(e.comissaoValor)}</b>
            ${e.agendamentoId ? `<div class="item-actions"><button class="btn small ghost" onclick="verNaAgenda('${e.data}')">Ver agendamento</button></div>` : ""}</div>`).join("")
            : '<p class="muted small">Nenhum atendimento recebido no período.</p>'}
        </details>
        ${aPagar > 0 ? `<button class="btn navy block" style="margin-top:12px" onclick="pagarComissao('${p.id}')">Pagar ${BRL(aPagar)} para ${esc(p.nome.split(" ")[0])}</button>` : ""}
      </div>`;
    }).join("")}
    <p class="small muted">Ao pagar, o valor sai do caixa do dia como despesa e a comissão fica marcada como paga. Fiado só gera comissão quando o cliente paga. Comissão é automática: para corrigir um valor, exclua o agendamento na Agenda (estorna caixa e comissão) e conclua de novo com o valor certo — antes de pagar a comissão.</p>`;
}
window.pagarComissao = profId => {
  const ini = inicioPeriodo(), p = profDe(profId);
  const dele = db.caixa.filter(e => e.profissionalId === profId && e.recebido && !e.comissaoPaga && e.data >= ini);
  const total = dele.reduce((s, e) => s + e.comissaoValor, 0);
  if (total <= 0) return;
  if (!confirm(`Pagar ${BRL(total)} de comissão para ${p.nome}?\n\nSai do caixa de hoje como despesa e as ${dele.length} comissão(ões) do período ficam marcadas como pagas. Depois de pago, esses atendimentos não podem mais ser excluídos/estornados.`)) return;
  dele.forEach(e => e.comissaoPaga = true);
  db.caixa.push({ id: uid(), data: hojeISO(), tipo: "saida", descricao: "Comissão — " + p.nome, valor: +total.toFixed(2), forma: "Pix", agendamentoId: "", profissionalId: "", comissaoValor: 0, comissaoPaga: true, clienteId: "", recebido: true, origem: "comissao" });
  salvar(); render(); toast(`✓ ${BRL(total)} de comissão pago para ${p.nome.split(" ")[0]} — saiu do caixa de hoje`);
};

/* ================= RELATÓRIOS E EXPORTAÇÃO (PDF / Excel) =================
   Uma conta só (dadosRelatorio) alimenta a tela, a impressão (PDF) e o
   Excel (CSV), para os três mostrarem exatamente os mesmos números. */
let periodoRelatorio = "mes";
let relDe = hojeISO().slice(0, 8) + "01", relAte = hojeISO();
const soma = lista => lista.reduce((t, e) => t + e.valor, 0);

function faixaRelatorio() {
  const hoje = hojeISO();
  if (periodoRelatorio === "hoje") return { ini: hoje, fim: hoje, rotulo: "Hoje — " + fmtDataBR(hoje) };
  if (periodoRelatorio === "semana") {
    const ini = addDias(hoje, -6);
    return { ini, fim: hoje, rotulo: "Últimos 7 dias — " + fmtDataBR(ini) + " a " + fmtDataBR(hoje) };
  }
  if (periodoRelatorio === "personalizado") {
    let ini = relDe || hoje, fim = relAte || hoje;
    if (ini > fim) [ini, fim] = [fim, ini];
    return { ini, fim, rotulo: fmtDataBR(ini) + " a " + fmtDataBR(fim) };
  }
  const ini = hoje.slice(0, 8) + "01";
  return { ini, fim: hoje, rotulo: "Este mês — " + fmtDataBR(ini) + " a " + fmtDataBR(hoje) };
}

function dadosRelatorio() {
  const { ini, fim, rotulo } = faixaRelatorio();
  const noPeriodo = d => d >= ini && d <= fim;
  const lancamentos = db.caixa.filter(e => noPeriodo(e.data))
    .sort((a, b) => (a.data + a.id).localeCompare(b.data + b.id));
  const entradas = lancamentos.filter(e => e.tipo === "entrada" && e.recebido);
  const saidas = lancamentos.filter(e => e.tipo === "saida");
  const entrou = soma(entradas), saiu = soma(saidas);
  const porForma = {};
  entradas.forEach(e => porForma[e.forma] = (porForma[e.forma] || 0) + e.valor);
  const vendasAvulsas = entradas.filter(e => !e.agendamentoId);
  // quem deve: todo o fiado em aberto hoje, mesmo o de antes do período
  const fiadoAberto = db.caixa.filter(e => e.tipo === "entrada" && !e.recebido)
    .sort((a, b) => a.data.localeCompare(b.data));
  // para onde foi: despesas do período somadas por descrição
  const mapaDespesas = {};
  saidas.forEach(e => {
    mapaDespesas[e.descricao] = mapaDespesas[e.descricao] || { descricao: e.descricao, valor: 0, qtd: 0 };
    mapaDespesas[e.descricao].valor += e.valor; mapaDespesas[e.descricao].qtd++;
  });
  const despesas = Object.values(mapaDespesas).sort((a, b) => b.valor - a.valor);
  const atendimentos = db.agendamentos
    .filter(a => a.status === "concluido" && noPeriodo(a.data))
    .sort((a, b) => (a.data + a.hora).localeCompare(b.data + b.hora))
    .map(a => {
      const e = db.caixa.find(x => x.agendamentoId === a.id);
      return {
        agendamento: a, cliente: cliDe(a.clienteId).nome, servico: servDe(a.servicoId).nome,
        profissional: profDe(a.profissionalId).nome,
        valor: e ? e.valor : servDe(a.servicoId).preco,
        forma: e ? e.forma : (a.pagamento || "—"), recebido: e ? e.recebido : a.pagamento !== "Fiado",
      };
    });
  const totalAtendimentos = atendimentos.reduce((t, a) => t + a.valor, 0);
  /* Mesma definição em Relatórios, Comissões, PDF e CSV (auditoria 25/12):
     "concluídos" = todos os atendimentos feitos no período, inclusive
     fiado; "recebidos" = só os pagos (é neles que a comissão conta);
     fiado em aberto = concluído ainda não recebido, sem comissão ainda. */
  const atendRecebidos = atendimentos.filter(a => a.recebido);
  const atendFiado = atendimentos.filter(a => !a.recebido);
  const comissoes = db.profissionais.map(p => {
    const dele = lancamentos.filter(e => e.profissionalId === p.id && e.recebido);
    return {
      profissional: p, qtd: dele.length, faturou: soma(dele),
      gerada: dele.reduce((t, e) => t + e.comissaoValor, 0),
      paga: dele.filter(e => e.comissaoPaga).reduce((t, e) => t + e.comissaoValor, 0),
      aPagar: dele.filter(e => !e.comissaoPaga).reduce((t, e) => t + e.comissaoValor, 0),
    };
  }).filter(c => c.qtd > 0);
  return {
    ini, fim, rotulo, lancamentos, entrou, saiu, sobrou: entrou - saiu, porForma,
    vendasAvulsasQtd: vendasAvulsas.length, vendasAvulsasValor: soma(vendasAvulsas),
    fiadoAberto, fiadoTotal: soma(fiadoAberto), despesas, atendimentos, totalAtendimentos,
    atendRecebidosQtd: atendRecebidos.length, atendFiadoQtd: atendFiado.length,
    valorRecebidoAtend: atendRecebidos.reduce((t, a) => t + a.valor, 0),
    valorFiadoAtend: atendFiado.reduce((t, a) => t + a.valor, 0),
    ticketMedio: atendimentos.length ? totalAtendimentos / atendimentos.length : 0,
    faltas: db.agendamentos.filter(a => a.status === "faltou" && noPeriodo(a.data)).length,
    cancelados: db.agendamentos.filter(a => a.status === "cancelado" && noPeriodo(a.data)).length,
    comissoes,
    comissaoGerada: comissoes.reduce((t, c) => t + c.gerada, 0),
    comissaoAPagar: comissoes.reduce((t, c) => t + c.aPagar, 0),
  };
}

function telaRelatorios() {
  const d = dadosRelatorio();
  const linha = (rotulo, valor, classe = "", forte = false) =>
    `<div class="list-item"><span class="grow ${forte ? "bold" : ""}">${rotulo}</span><b class="money ${classe}">${valor}</b></div>`;
  return `
    <h1 class="page">Relatórios</h1><p class="sub">Confira o período e tire em PDF ou Excel</p>
    <div class="chips">${[["hoje", "Hoje"], ["semana", "7 dias"], ["mes", "Este mês"], ["personalizado", "Personalizado"]]
      .map(([id, nome]) => `<button class="chip ${periodoRelatorio === id ? "active" : ""}" onclick="periodoRelatorio='${id}';render()">${nome}</button>`).join("")}</div>
    ${periodoRelatorio === "personalizado" ? `<div class="grid2">
      <div class="field"><label>De</label>${campoDataBR(relDe, `onchange="const iso=parseDataBR(this.value);if(!iso){toast('Data inválida — use dd/mm/aaaa');this.value=fmtDataBR(relDe);return;}relDe=iso;render()"`)}</div>
      <div class="field"><label>Até</label>${campoDataBR(relAte, `onchange="const iso=parseDataBR(this.value);if(!iso){toast('Data inválida — use dd/mm/aaaa');this.value=fmtDataBR(relAte);return;}relAte=iso;render()"`)}</div>
    </div>` : ""}
    <p class="small muted" style="margin:-4px 0 12px"><b>${esc(d.rotulo)}</b> • ${esc(db.negocio.nome)}</p>
    <div class="summary">
      <div class="box"><span>Entrou</span><b class="money pos">${BRL(d.entrou)}</b></div>
      <div class="box"><span>Saiu</span><b class="money neg">${BRL(d.saiu)}</b></div>
      <div class="box"><span>Sobrou</span><b class="money">${BRL(d.sobrou)}</b></div>
    </div>
    <div class="row" style="gap:10px">
      <button class="btn primary grow" onclick="imprimirRelatorio()">PDF (imprimir)</button>
      <button class="btn navy grow" onclick="exportarExcelRelatorio()">Excel (CSV)</button>
    </div>
    <p class="small muted" style="margin:8px 0 4px">PDF abre a impressão limpa do relatório — escolha “Salvar como PDF”. Excel baixa um arquivo CSV (separado por “;”) que abre direto no Excel, com os valores somáveis.</p>

    <div class="section-title">Resumo do período</div>
    <div class="card">
      ${Object.keys(d.porForma).length
        ? Object.entries(d.porForma).sort((a, b) => b[1] - a[1]).map(([f, v]) => linha("Entrou em " + esc(f), BRL(v))).join("")
        : linha("Entrou", BRL(0))}
      ${linha("Saiu (despesas e comissões pagas)", "− " + BRL(d.saiu), "neg")}
      ${linha("Sobrou (entrou − saiu)", BRL(d.sobrou), d.sobrou >= 0 ? "pos" : "neg", true)}
      ${linha(`Atendimentos concluídos (${d.atendimentos.length} — ${d.atendRecebidosQtd} recebido(s), ${d.atendFiadoQtd} em fiado aberto)`, BRL(d.totalAtendimentos))}
      ${d.atendimentos.length ? linha("Ticket médio por atendimento concluído", BRL(d.ticketMedio)) : ""}
      ${d.vendasAvulsasQtd ? linha(`Vendas/recebimentos avulsos (${d.vendasAvulsasQtd})`, BRL(d.vendasAvulsasValor)) : ""}
      ${d.faltas || d.cancelados ? `<div class="list-item"><span class="grow muted">Faltas: ${d.faltas} • Cancelados: ${d.cancelados}</span></div>` : ""}
      <p class="small muted" style="margin:10px 0 0">“Atendimentos concluídos” conta todos os feitos no período, inclusive fiado. “Entrou” e a comissão só contam o recebido — por isso Comissões, que mostra só os recebidos, pode mostrar menos que os concluídos aqui no mesmo período.</p>
    </div>

    <div class="section-title">Quem deve (fiado em aberto) — ${BRL(d.fiadoTotal)}</div>
    <div class="card">${d.fiadoAberto.length ? d.fiadoAberto.map(e => `
      <div class="list-item"><div class="grow">
          <div class="bold">${esc(cliDe(e.clienteId).nome)} <span class="badge b-fiado">fiado</span></div>
          <div class="small muted">${esc(e.descricao)} • desde ${fmtDataBR(e.data)}</div></div>
        <b class="money">${BRL(e.valor)}</b>
        <div class="item-actions"><button class="btn small ghost" onclick="verNoCaixa('${e.data}')">Cobrar no caixa</button></div>
      </div>`).join("") : '<div class="empty"><b>Ninguém devendo</b>Nenhum fiado em aberto.</div>'}
      ${d.fiadoAberto.length ? '<p class="small muted" style="margin:10px 0 0">É todo o fiado em aberto hoje, mesmo o de antes do período escolhido. Cobrança um a um em Caixa › A receber.</p>' : ""}
    </div>

    <div class="section-title">Para onde foi</div>
    <div class="card">${d.despesas.length ? d.despesas.map(x =>
      linha(esc(x.descricao) + (x.qtd > 1 ? ` <span class="muted small">(${x.qtd}x)</span>` : ""), "− " + BRL(x.valor), "neg")).join("")
      : '<div class="empty"><b>Nenhuma despesa no período</b></div>'}</div>

    <div class="section-title">Atendimentos do período (${d.atendimentos.length})</div>
    <div class="card">
      ${linha("Total em atendimentos concluídos (recebido + fiado em aberto)", BRL(d.totalAtendimentos), "", true)}
      <details class="more"><summary>ver detalhes (${d.atendimentos.length} atendimento(s))</summary>
      ${d.atendimentos.length ? d.atendimentos.map(a => `
        <div class="list-item"><div class="grow">
            <div class="bold">${esc(a.cliente)} ${a.recebido ? "" : '<span class="badge b-fiado">fiado</span>'}</div>
            <div class="small muted">${fmtDataBR(a.agendamento.data)} às ${a.agendamento.hora} • ${esc(a.servico)} com ${esc(a.profissional)} • ${esc(a.forma)}</div></div>
          <b class="money">${BRL(a.valor)}</b>
          <div class="item-actions"><button class="btn small ghost" onclick="verNaAgenda('${a.agendamento.data}')">Ver na agenda</button></div>
        </div>`).join("") : '<p class="muted small">Nenhum atendimento concluído no período.</p>'}
      </details>
    </div>

    <div class="section-title">Comissões do período</div>
    <div class="card">
      ${d.comissoes.length ? d.comissoes.map(c => `
        <div class="list-item"><span class="dot" style="background:${c.profissional.cor};width:14px;height:14px"></span>
          <div class="grow"><div class="bold">${esc(c.profissional.nome)}</div>
          <div class="small muted">${c.qtd} atendimento(s) recebido(s) • faturou ${BRL(c.faturou)} • comissão gerada ${BRL(c.gerada)}${c.paga ? " • já paga " + BRL(c.paga) : ""}</div></div>
          <div style="text-align:right"><div class="small muted">a pagar</div><b class="money">${BRL(c.aPagar)}</b></div>
        </div>`).join("") : '<div class="empty"><b>Nenhuma comissão no período</b></div>'}
      ${d.comissoes.length ? linha("Total de comissões a pagar (geradas no período)", BRL(d.comissaoAPagar), "", true) : ""}
      <p class="small muted" style="margin:10px 0 0">Fiado só gera comissão quando o cliente paga. Pagar e ver o detalhe de cada atendimento é em Comissões.</p>
      <button class="btn block" style="margin-top:10px" onclick="irPara('comissoes')">Ver em Comissões</button>
    </div>

    <div class="section-title">Lançamentos do período (${d.lancamentos.length})</div>
    <div class="card">
      <details class="more"><summary>ver detalhes (${d.lancamentos.length} lançamento(s))</summary>
      ${d.lancamentos.length ? d.lancamentos.map(e => `
        <div class="list-item"><div class="grow">
            <div class="bold">${esc(e.descricao)} ${!e.recebido ? '<span class="badge b-fiado">fiado</span>' : ""}</div>
            <div class="small muted">${fmtDataBR(e.data)} • ${esc(e.forma)}${e.profissionalId ? " • " + esc(profDe(e.profissionalId).nome) : ""}</div></div>
          <b class="money ${e.tipo === "entrada" ? "pos" : "neg"}">${e.tipo === "entrada" ? "+" : "−"} ${BRL(e.valor)}</b>
          <div class="item-actions"><button class="btn small ghost" onclick="verNoCaixa('${e.data}')">Ver no caixa</button></div>
        </div>`).join("") : '<p class="muted small">Nenhum lançamento no período.</p>'}
      </details>
      <p class="small muted" style="margin:10px 0 0">Para corrigir um valor, use a tela de origem (Agenda ou Caixa) — o relatório é só leitura e se atualiza sozinho.</p>
    </div>`;
}
/* ---- PDF: impressão limpa (o navegador salva como PDF) ---- */
function tabelaImpressao(cabecalho, linhas) {
  if (!linhas.length) return '<p class="print-empty">Nada neste item.</p>';
  return `<table class="print-table"><thead><tr>${cabecalho.map(c => `<th>${c}</th>`).join("")}</tr></thead>
    <tbody>${linhas.map(l => `<tr>${l.map((c, i) => `<td class="${i === l.length - 1 ? "print-num" : ""}">${c}</td>`).join("")}</tr>`).join("")}</tbody></table>`;
}
window.imprimirRelatorio = () => {
  const d = dadosRelatorio();
  const agora = new Date();
  $("#print-area").innerHTML = `
    <div class="print-head">
      <div><h1>${esc(db.negocio.nome)}</h1><p>Relatório — Gestão Essencial • Tá Conferido<span class="tcp-pro">Pro</span><span class="tcp-check" aria-hidden="true">✓</span></p></div>
      <div class="print-periodo"><b>${esc(d.rotulo)}</b><span>Gerado em ${agora.toLocaleDateString("pt-BR")} às ${agora.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })}</span></div>
    </div>
    <div class="print-summary">
      <div><span>Entrou</span><b>${BRL(d.entrou)}</b></div>
      <div><span>Saiu</span><b>${BRL(d.saiu)}</b></div>
      <div><span>Sobrou</span><b>${BRL(d.sobrou)}</b></div>
      <div><span>Fiado em aberto</span><b>${BRL(d.fiadoTotal)}</b></div>
    </div>
    <h2>Resumo do período</h2>
    ${tabelaImpressao(["Item", "Valor"], [
      ...Object.entries(d.porForma).sort((a, b) => b[1] - a[1]).map(([f, v]) => ["Entrou em " + esc(f), BRL(v)]),
      ["Saiu (despesas e comissões pagas)", "− " + BRL(d.saiu)],
      ["<b>Sobrou (entrou − saiu)</b>", "<b>" + BRL(d.sobrou) + "</b>"],
      [`Atendimentos concluídos (${d.atendimentos.length} — ${d.atendRecebidosQtd} recebido(s), ${d.atendFiadoQtd} em fiado aberto)`, BRL(d.totalAtendimentos)],
      ...(d.atendimentos.length ? [["Ticket médio por atendimento concluído", BRL(d.ticketMedio)]] : []),
      ...(d.vendasAvulsasQtd ? [[`Vendas/recebimentos avulsos (${d.vendasAvulsasQtd})`, BRL(d.vendasAvulsasValor)]] : []),
      ["Faltas / cancelados no período", d.faltas + " / " + d.cancelados],
    ])}
    <p class="print-note">“Atendimentos concluídos” conta todos os feitos no período, inclusive fiado. “Entrou” e a comissão só contam o recebido.</p>
    <h2>Quem deve (fiado em aberto) — ${BRL(d.fiadoTotal)}</h2>
    ${tabelaImpressao(["Cliente", "Desde", "Descrição", "Valor"],
      d.fiadoAberto.map(e => [esc(cliDe(e.clienteId).nome), fmtDataBR(e.data), esc(e.descricao), BRL(e.valor)]))}
    <p class="print-note">Todo o fiado em aberto hoje, mesmo o de antes do período.</p>
    <h2>Para onde foi</h2>
    ${tabelaImpressao(["Despesa", "Valor"],
      d.despesas.map(x => [esc(x.descricao) + (x.qtd > 1 ? ` (${x.qtd}x)` : ""), "− " + BRL(x.valor)]))}
    <h2>Atendimentos do período (${d.atendimentos.length}) — ${BRL(d.totalAtendimentos)}</h2>
    ${tabelaImpressao(["Data", "Cliente", "Serviço", "Profissional", "Forma", "Valor"],
      d.atendimentos.map(a => [fmtDataBR(a.agendamento.data) + " " + a.agendamento.hora, esc(a.cliente),
        esc(a.servico), esc(a.profissional), esc(a.forma) + (a.recebido ? "" : " (em aberto)"), BRL(a.valor)]))}
    <h2>Comissões do período</h2>
    ${tabelaImpressao(["Profissional", "Atendimentos recebidos", "Faturou", "Comissão gerada", "Já paga", "A pagar"],
      d.comissoes.map(c => [esc(c.profissional.nome), String(c.qtd), BRL(c.faturou), BRL(c.gerada), BRL(c.paga), BRL(c.aPagar)]))}
    <p class="print-note">Fiado só gera comissão quando o cliente paga — “Atendimentos recebidos” é só quem já pagou. “A pagar” é a comissão gerada no período ainda não paga.</p>
    <h2>Lançamentos do período (${d.lancamentos.length})</h2>
    ${tabelaImpressao(["Data", "Tipo", "Descrição", "Forma", "Valor"],
      d.lancamentos.map(e => [fmtDataBR(e.data), e.tipo === "entrada" ? "Entrada" : "Saída",
        esc(e.descricao) + (!e.recebido ? " (fiado em aberto)" : ""), esc(e.forma),
        (e.tipo === "entrada" ? "+ " : "− ") + BRL(e.valor)]))}
    <p class="print-foot">Relatório gerado no Gestão Essencial (demonstração com dados de exemplo, só neste aparelho) • Tá Conferido<span class="tcp-pro">Pro</span><span class="tcp-check" aria-hidden="true">✓</span> — Sistemas de Gestão</p>`;
  window.print();
};

/* ---- Excel: CSV com ";" e vírgula decimal, que abre direto no Excel ---- */
function baixarArquivo(nome, conteudo, tipo) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([conteudo], { type: tipo }));
  a.download = nome; document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}
const celulaCSV = c => typeof c === "number" ? (Number.isInteger(c) ? String(c) : c.toFixed(2).replace(".", ","))
  : '"' + String(c ?? "").replace(/"/g, '""') + '"';
window.exportarExcelRelatorio = () => {
  const d = dadosRelatorio();
  const L = [];
  L.push(["Relatório — Gestão Essencial (Tá ConferidoPro)"]);
  L.push(["Negócio", db.negocio.nome]);
  L.push(["Período", d.rotulo]);
  L.push(["Gerado em", new Date().toLocaleString("pt-BR")]);
  L.push([]);
  L.push(["RESUMO DO PERÍODO", "Valor (R$)"]);
  Object.entries(d.porForma).sort((a, b) => b[1] - a[1]).forEach(([f, v]) => L.push(["Entrou em " + f, v]));
  L.push(["Entrou (total recebido)", d.entrou]);
  L.push(["Saiu (despesas e comissões pagas)", -d.saiu]);
  L.push(["Sobrou (entrou - saiu)", d.sobrou]);
  L.push(["Atendimentos concluídos (qtd)", d.atendimentos.length]);
  L.push(["Atendimentos recebidos (qtd) — comissão conta nestes", d.atendRecebidosQtd]);
  L.push(["Atendimentos em fiado aberto (qtd) — sem comissão ainda", d.atendFiadoQtd]);
  L.push(["Total em atendimentos concluídos (recebido + fiado em aberto)", d.totalAtendimentos]);
  L.push(["Total recebido nesses atendimentos", d.valorRecebidoAtend]);
  L.push(["Total em fiado aberto nesses atendimentos", d.valorFiadoAtend]);
  L.push(["Ticket médio por atendimento concluído", +d.ticketMedio.toFixed(2)]);
  L.push(["Vendas/recebimentos avulsos (qtd)", d.vendasAvulsasQtd]);
  L.push(["Vendas/recebimentos avulsos (valor)", d.vendasAvulsasValor]);
  L.push(["Faltas no período", d.faltas]);
  L.push(["Cancelados no período", d.cancelados]);
  L.push(["Fiado em aberto hoje (total)", d.fiadoTotal]);
  L.push([]);
  L.push(["QUEM DEVE (FIADO EM ABERTO)"]);
  L.push(["Cliente", "Desde", "Descrição", "Valor (R$)"]);
  d.fiadoAberto.forEach(e => L.push([cliDe(e.clienteId).nome, fmtDataBR(e.data), e.descricao, e.valor]));
  L.push([]);
  L.push(["PARA ONDE FOI (DESPESAS DO PERÍODO)"]);
  L.push(["Despesa", "Quantidade", "Valor (R$)"]);
  d.despesas.forEach(x => L.push([x.descricao, x.qtd, -x.valor]));
  L.push([]);
  L.push(["ATENDIMENTOS DO PERÍODO"]);
  L.push(["Data", "Hora", "Cliente", "Serviço", "Profissional", "Forma", "Situação", "Valor (R$)"]);
  d.atendimentos.forEach(a => L.push([fmtDataBR(a.agendamento.data), a.agendamento.hora, a.cliente,
    a.servico, a.profissional, a.forma, a.recebido ? "Recebido" : "Fiado em aberto", a.valor]));
  L.push([]);
  L.push(["COMISSÕES DO PERÍODO"]);
  L.push(["Profissional", "Atendimentos recebidos", "Faturou (R$)", "Comissão gerada (R$)", "Já paga (R$)", "A pagar (R$)"]);
  d.comissoes.forEach(c => L.push([c.profissional.nome, c.qtd, c.faturou, c.gerada, c.paga, c.aPagar]));
  L.push([]);
  L.push(["LANÇAMENTOS DO PERÍODO"]);
  L.push(["Data", "Tipo", "Descrição", "Forma", "Profissional", "Situação", "Valor (R$)"]);
  d.lancamentos.forEach(e => L.push([fmtDataBR(e.data), e.tipo === "entrada" ? "Entrada" : "Saída",
    e.descricao, e.forma, e.profissionalId ? profDe(e.profissionalId).nome : "",
    e.recebido ? "Recebido/pago" : "Fiado em aberto", e.tipo === "entrada" ? e.valor : -e.valor]));
  const csv = "\uFEFF" + L.map(linha => linha.map(celulaCSV).join(";")).join("\r\n");
  baixarArquivo(`relatorio-gestao-essencial-${d.ini}_a_${d.fim}.csv`, csv, "text/csv;charset=utf-8");
  toast("✓ Excel (CSV) baixado — abra o arquivo no Excel");
};

/* ================= AJUSTES ================= */
function telaAjustes() {
  return `
    <h1 class="page">Ajustes</h1><p class="sub">Serviços, profissionais e o link dos clientes</p>

    <div class="section-title">Link de agendamento do cliente</div>
    <div class="card">
      <p class="small muted" style="margin-top:0">Coloque no WhatsApp e no Instagram. O cliente escolhe serviço, profissional e horário sozinho — e cai direto na sua agenda.</p>
      <div class="row" style="gap:10px">
        <button class="btn primary grow" onclick="copiarLink()">Copiar link</button>
        <button class="btn grow" onclick="abrirLinkAgendamento()">Ver como o cliente vê</button>
      </div>
    </div>

    <div class="section-title">Serviços e preços</div>
    <div class="card">
      ${db.servicos.map(s => `<div class="list-item">
        <div class="grow"><div class="bold">${esc(s.nome)}${s.ativo ? "" : ' <span class="badge b-cancelado">inativo</span>'}</div>
        <div class="small muted">${s.duracao} min${s.ativo ? "" : " • não aparece para agendar"}</div></div>
        <b class="money">${BRL(s.preco)}</b>
        <div class="item-actions">
          <button class="btn small" onclick="editarServico('${s.id}')">✎ Editar</button>
          <button class="btn small danger-soft" onclick="excluirServico('${s.id}')">Excluir</button>
        </div></div>`).join("")}
      <button class="btn block" style="margin-top:12px" onclick="editarServico('')">+ Novo serviço</button>
    </div>

    <div class="section-title">Profissionais e comissão</div>
    <div class="card">
      ${db.profissionais.map(p => `<div class="list-item">
        <span class="dot" style="background:${p.cor};width:14px;height:14px"></span>
        <div class="grow"><div class="bold">${esc(p.nome)}${p.ativo ? "" : ' <span class="badge b-cancelado">inativo</span>'}</div>
        <div class="small muted">${esc(p.funcao)} • comissão de ${p.comissao}%${p.ativo ? "" : " • não aparece para agendar"}</div></div>
        <div class="item-actions">
          <button class="btn small" onclick="editarProfissional('${p.id}')">✎ Editar</button>
          <button class="btn small danger-soft" onclick="excluirProfissional('${p.id}')">Excluir</button>
        </div></div>`).join("")}
      <button class="btn block" style="margin-top:12px" onclick="editarProfissional('')">+ Novo profissional</button>
    </div>

    <div class="section-title">Seu negócio</div>
    <div class="card">
      <div class="field"><label>Nome do negócio</label>
        <input id="aj-nome" value="${esc(db.negocio.nome)}"></div>
      <button class="btn navy block" onclick="salvarNegocio()">Salvar nome</button>
      <details class="more"><summary>ver detalhes</summary>
        <p class="small muted">Gestão Essencial • Tá Conferido<span class="tcp-pro">Pro</span><span class="tcp-check" aria-hidden="true">✓</span> — Sistemas de Gestão.<br>
        Agenda, caixa do dia, clientes e comissões para pequenas empresas.</p>
        <button class="btn danger block" onclick="restaurarExemplo()">Restaurar dados de exemplo</button>
      </details>
    </div>`;
}
window.salvarNegocio = () => {
  const nome = $("#aj-nome").value.trim();
  if (!nome) return toast("Digite o nome do negócio");
  db.negocio.nome = nome; salvar(); render(); toast("✓ Nome salvo");
};
window.restaurarExemplo = () => {
  if (!confirm("Voltar aos dados de exemplo do salão? O que você lançou neste aparelho será apagado.")) return;
  db = seed(); salvar(); tela = "agenda"; dataAgenda = hojeISO(); render(); toast("Dados de exemplo restaurados");
};
window.editarServico = id => {
  const s = db.servicos.find(x => x.id === id) || { nome: "", preco: "", duracao: 45, ativo: true };
  abrirModal(`<button class="close" onclick="fecharModal()">✕</button>
    <h2>${id ? "Editar serviço" : "Novo serviço"}</h2><p class="sub">Preço e duração entram na agenda e no caixa.</p>
    <div class="field"><label>Nome</label><input id="es-nome" value="${esc(s.nome)}" placeholder="Ex.: Corte + barba"></div>
    <div class="grid2">
      <div class="field"><label>Preço (R$)</label><input id="es-preco" type="number" inputmode="decimal" step="0.01" min="0" value="${s.preco}"></div>
      <div class="field"><label>Duração (min)</label><input id="es-dur" type="number" inputmode="numeric" step="5" min="5" value="${s.duracao}"></div>
    </div>
    <label class="check-row"><input type="checkbox" id="es-ativo" ${s.ativo ? "checked" : ""}> Ativo — aparece na agenda e no link do cliente</label>
    <button class="btn primary block" onclick="salvarServico('${id}')">Salvar serviço</button>
    ${id ? `<button class="btn danger block" style="margin-top:10px" onclick="excluirServico('${id}')">Excluir serviço</button>` : ""}`);
};
window.salvarServico = id => {
  const nome = $("#es-nome").value.trim(), preco = parseFloat($("#es-preco").value) || 0, duracao = parseInt($("#es-dur").value) || 30;
  if (!nome || preco <= 0) return toast("Preencha nome e preço");
  const ativo = $("#es-ativo").checked;
  if (id) Object.assign(db.servicos.find(x => x.id === id), { nome, preco, duracao, ativo });
  else db.servicos.push({ id: uid(), nome, preco, duracao, ativo });
  salvar(); fecharModal(); render(); toast("✓ Serviço salvo");
};
window.excluirServico = id => {
  const s = db.servicos.find(x => x.id === id); if (!s) return;
  const usos = db.agendamentos.filter(a => a.servicoId === id && a.status !== "cancelado").length;
  if (usos) {
    if (s.ativo && confirm(`"${s.nome}" já foi usado em ${usos} agendamento(s): excluir apagaria nome e preço do histórico.\n\nQuer DESATIVAR em vez disso? Ele some da agenda e do link do cliente, e o histórico fica intacto.`)) {
      s.ativo = false; salvar(); fecharModal(); render(); toast(`"${s.nome}" desativado — não aparece mais para agendar`);
    } else if (!s.ativo) alert(`"${s.nome}" já está desativado e tem ${usos} agendamento(s) no histórico, então fica guardado para o histórico não quebrar.`);
    return;
  }
  if (!confirm(`Excluir o serviço "${s.nome}" (${BRL(s.preco)})? Ele nunca foi agendado, então nada mais muda.`)) return;
  db.servicos = db.servicos.filter(x => x.id !== id);
  salvar(); fecharModal(); render(); toast("Serviço excluído");
};
window.editarProfissional = id => {
  const p = db.profissionais.find(x => x.id === id) || { nome: "", funcao: "", comissao: 40, ativo: true };
  abrirModal(`<button class="close" onclick="fecharModal()">✕</button>
    <h2>${id ? "Editar profissional" : "Novo profissional"}</h2>
    <p class="sub">A comissão é calculada sozinha a cada atendimento.</p>
    <div class="field"><label>Nome</label><input id="ep-nome" value="${esc(p.nome)}"></div>
    <div class="grid2">
      <div class="field"><label>Função</label><input id="ep-funcao" value="${esc(p.funcao)}" placeholder="Ex.: Barbeiro"></div>
      <div class="field"><label>Comissão (%)</label><input id="ep-com" type="number" inputmode="numeric" min="0" max="100" value="${p.comissao}"></div>
    </div>
    <label class="check-row"><input type="checkbox" id="ep-ativo" ${p.ativo ? "checked" : ""}> Ativo — aparece na agenda e no link do cliente</label>
    <button class="btn primary block" onclick="salvarProfissional('${id}')">Salvar profissional</button>
    ${id ? `<button class="btn danger block" style="margin-top:10px" onclick="excluirProfissional('${id}')">Excluir profissional</button>` : ""}`);
};
window.salvarProfissional = id => {
  const nome = $("#ep-nome").value.trim(), funcao = $("#ep-funcao").value.trim(), comissao = Math.min(100, Math.max(0, parseFloat($("#ep-com").value) || 0));
  if (!nome) return toast("Digite o nome");
  const ativo = $("#ep-ativo").checked;
  if (id) Object.assign(db.profissionais.find(x => x.id === id), { nome, funcao, comissao, ativo });
  else {
    const cores = ["#7c3aed", "#2563eb", "#db2777", "#059669", "#d97706", "#0891b2"];
    db.profissionais.push({ id: uid(), nome, funcao, comissao, cor: cores[db.profissionais.length % cores.length], ativo });
  }
  salvar(); fecharModal(); render(); toast("✓ Profissional salvo");
};
window.excluirProfissional = id => {
  const p = db.profissionais.find(x => x.id === id); if (!p) return;
  const usos = db.agendamentos.filter(a => a.profissionalId === id && a.status !== "cancelado").length;
  const aPagar = db.caixa.filter(e => e.profissionalId === id && e.recebido && !e.comissaoPaga)
    .reduce((t, e) => t + e.comissaoValor, 0);
  if (usos || aPagar > 0) {
    if (p.ativo && confirm(`${p.nome} tem ${usos} agendamento(s) no histórico${aPagar > 0 ? ` e ${BRL(aPagar)} de comissão a pagar` : ""}: excluir quebraria histórico e comissão.\n\nQuer DESATIVAR em vez disso? Sai da agenda e do link do cliente; histórico e comissão a pagar continuam em Comissões.`)) {
      p.ativo = false; salvar(); fecharModal(); render(); toast(`${p.nome} desativado(a) — comissão a pagar continua em Comissões`);
    } else if (!p.ativo) alert(`${p.nome} já está desativado(a) e tem histórico/comissão, então o cadastro fica guardado para não quebrar a conta.`);
    return;
  }
  if (!confirm(`Excluir o profissional ${p.nome}? Ele não tem agendamentos nem comissão, então nada mais muda.`)) return;
  db.profissionais = db.profissionais.filter(x => x.id !== id);
  salvar(); fecharModal(); render(); toast("Profissional excluído");
};

/* ================= LINK DE AGENDAMENTO (tela do cliente) ================= */
function linkAgendamento() { return location.origin + location.pathname + "?agendar"; }
window.copiarLink = async () => {
  try { await navigator.clipboard.writeText(linkAgendamento()); toast("✓ Link copiado — cole no WhatsApp e no Instagram"); }
  catch { prompt("Copie o link de agendamento:", linkAgendamento()); }
};
window.abrirLinkAgendamento = () => { location.href = linkAgendamento(); };

let cli = { servicoId: "", profissionalId: "", data: hojeISO(), hora: "", feito: null };
function renderCliente() {
  if (cli.feito) {
    const a = cli.feito, s = servDe(a.servicoId), p = profDe(a.profissionalId);
    $("#app").innerHTML = `<div class="client-wrap">
      <div class="card success">
        <div class="big-check">${CHECK}</div>
        <h1 style="margin:0 0 6px">Horário reservado!</h1>
        <p class="muted" style="margin:0">${esc(s.nome)} com ${esc(p.nome)}<br>
        <b style="color:var(--ink)">${fmtData(a.data)} às ${a.hora}</b></p>
        <p class="small muted">O ${esc(db.negocio.nome)} vai confirmar pelo seu WhatsApp. Se precisar remarcar, é só chamar por lá.</p>
        <button class="btn block" onclick="cli.feito=null;cli.hora='';render()">Agendar outro horário</button>
      </div>
      <div class="footer-brand">Agendamento por <b>Tá Conferido<span class="tcp-pro">Pro</span><span class="tcp-check" aria-hidden="true">✓</span></b> • Gestão Essencial</div></div>`;
    return;
  }
  const s = cli.servicoId ? servDe(cli.servicoId) : null;
  const dias = [0, 1, 2, 3, 4, 5, 6].map(n => hojeISO(n));
  $("#app").innerHTML = `<div class="client-wrap">
    <div class="client-hero">
      <div class="logo">${CHECK}</div>
      <h1>${esc(db.negocio.nome)}</h1>
      <p>Agende seu horário em menos de um minuto</p>
    </div>

    <div class="step-label">1. O que você quer fazer?</div>
    <div class="pick">${db.servicos.filter(x => x.ativo).map(x => `
      <button class="${cli.servicoId === x.id ? "sel" : ""}" onclick="cli.servicoId='${x.id}';cli.hora='';render()">
        <b>${esc(x.nome)}</b><span>${BRL(x.preco)} • ${x.duracao} min</span></button>`).join("")}</div>

    ${cli.servicoId ? `
    <div class="step-label">2. Com quem?</div>
    <div class="pick">${db.profissionais.filter(p => p.ativo).map(p => `
      <button class="${cli.profissionalId === p.id ? "sel" : ""}" onclick="cli.profissionalId='${p.id}';cli.hora='';render()">
        <b><span class="dot" style="background:${p.cor};display:inline-block;vertical-align:-1px;margin-right:6px"></span>${esc(p.nome)}</b>
        <span>${esc(p.funcao)}</span></button>`).join("")}</div>` : ""}

    ${cli.profissionalId ? `
    <div class="step-label">3. Qual dia e horário?</div>
    <div class="chips">${dias.map(d => `<button class="chip ${cli.data === d ? "active" : ""}" onclick="cli.data='${d}';cli.hora='';render()">
      ${d === hojeISO() ? "Hoje" : d === hojeISO(1) ? "Amanhã" : fmtDataCurta(d)}</button>`).join("")}</div>
    <div class="slots">${HORARIOS.map(h => {
      const ocupado = horarioOcupado(cli.profissionalId, cli.data, h, s.duracao);
      const passou = cli.data === hojeISO() && h <= new Date().toTimeString().slice(0, 5);
      return `<button class="slot ${cli.hora === h ? "sel" : ""}" ${ocupado || passou ? "disabled" : ""} onclick="cli.hora='${h}';render()">${h}</button>`;
    }).join("")}</div>` : ""}

    ${cli.hora ? `
    <div class="step-label">4. Seus dados</div>
    <div class="card">
      <p class="small muted" style="margin-top:0">${esc(s.nome)} com ${esc(profDe(cli.profissionalId).nome)} • ${fmtData(cli.data)} às ${cli.hora} • ${BRL(s.preco)}</p>
      <div class="field"><label>Seu nome</label><input id="cli-nome" placeholder="Nome completo" autocomplete="name"></div>
      <div class="field"><label>Seu WhatsApp</label><input id="cli-tel" inputmode="tel" placeholder="(11) 9...." autocomplete="tel"></div>
      <button class="btn primary block" onclick="confirmarAgendamentoCliente()">Confirmar agendamento</button>
    </div>` : ""}
    <div class="footer-brand">Agendamento por <b>Tá Conferido<span class="tcp-pro">Pro</span><span class="tcp-check" aria-hidden="true">✓</span></b> • Gestão Essencial</div>
  </div>`;
  window.scrollTo(0, 0);
}
window.cli = cli;
window.confirmarAgendamentoCliente = () => {
  const nome = $("#cli-nome").value.trim(), tel = $("#cli-tel").value.trim();
  if (!nome) return toast("Digite seu nome");
  if (soDigitos(tel).length < 10) return toast("Digite seu WhatsApp com DDD");
  if (horarioOcupado(cli.profissionalId, cli.data, cli.hora, servDe(cli.servicoId).duracao))
    return toast("Esse horário acabou de ser reservado — escolha outro");
  let cliente = db.clientes.find(c => soDigitos(c.telefone) === soDigitos(tel));
  if (!cliente) { cliente = { id: uid(), nome, telefone: tel, faltas: 0, obs: "" }; db.clientes.push(cliente); }
  const a = { id: uid(), clienteId: cliente.id, profissionalId: cli.profissionalId, servicoId: cli.servicoId, data: cli.data, hora: cli.hora, status: "agendado", origem: "link", pagamento: "" };
  db.agendamentos.push(a);
  salvar(); cli.feito = a; render();
};

/* ---------------- início ---------------- */
render();
if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
  navigator.serviceWorker.register("sw.js").catch(() => {});
}
