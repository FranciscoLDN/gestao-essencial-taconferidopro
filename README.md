# Gestão Essencial — Tá ConferidoPro

Modelo base do sistema para pequenas empresas (salão, barbearia, loja de roupas,
prestador de serviço). Preço de lançamento: **R$ 79/mês, sem IA** — quem quer
inteligência artificial vai para o Gestão Pro, com Analisar IA PRO incluída.

> **O que é este pacote:** modelo demonstrável e funcional, com dados de exemplo
> de um salão, salvando no aparelho (localStorage) para testar e mostrar ao cliente.
> Não é ainda o produto final de assinatura: a versão vendida usa a mesma base na
> nuvem (login por empresa, dados guardados na nuvem, bloqueio por assinatura),
> reaproveitando a estrutura do ContemplaPro. Cada cliente novo é uma adaptação
> deste modelo (nome, serviços, profissionais e comissões dele).

## Telas

- **Agenda** (a primeira tela): atendimentos do dia por horário, com profissional,
  serviço e preço. Botões grandes: **Concluir**, **WhatsApp** (lembrete pronto),
  **Confirmar** e **Mais** (faltou / cancelar). Cliente que já faltou 2+ vezes
  aparece com alerta para pedir sinal.
- **Caixa**: entrou / saiu / saldo do dia, lançamentos, **A receber (fiado)** com
  botão Cobrar (mensagem pronta no WhatsApp, envio um a um), recebimento manual,
  despesa manual e **fechamento do dia** (por forma de pagamento + comissões geradas).
- **Clientes**: busca, cadastro simples (nome + WhatsApp), faltas registradas,
  histórico de atendimentos, quanto já gastou e botão de WhatsApp.
- **Comissões**: por profissional, período hoje / 7 dias / mês, detalhe atrás de
  "ver detalhes" e botão **Pagar** (sai do caixa do dia como despesa).
- **Relatórios**: período hoje / 7 dias / este mês / personalizado (de–até), com
  **entrou / saiu / sobrou**, entrou por forma de pagamento, **quem deve**
  (todo o fiado em aberto), **para onde foi** (despesas somadas), atendimentos
  do período, comissões por profissional e lançamentos (detalhe atrás de
  "ver detalhes"). Botões **PDF (imprimir)** — impressão limpa, salvar como
  PDF no navegador — e **Excel (CSV)** — arquivo CSV separado por ";" com
  vírgula decimal, que abre direto no Excel com valores somáveis. Tela, PDF e
  Excel usam a mesma conta, então os números batem. Atalho no fechamento do
  Caixa. Relatório é só leitura: corrigir valor é na Agenda/Caixa.
- **Ajustes**: link de agendamento do cliente, serviços e preços, profissionais e
  % de comissão, nome do negócio e restaurar dados de exemplo.
- **Link do cliente** (`?agendar` no endereço): o cliente escolhe serviço →
  profissional → dia/horário livre → nome e WhatsApp. O agendamento cai direto na
  agenda marcado como **"pelo link"**. É esse link que vai no WhatsApp e no
  Instagram do negócio.

## Regras

- **Concluir atendimento** lança o valor no caixa e calcula a comissão do
  profissional automaticamente (valor pode ser ajustado na hora, ex.: desconto).
- Formas de pagamento: Pix, Cartão, Dinheiro e **Fiado**. Fiado fica em
  Caixa › A receber; a comissão só conta quando o cliente paga.
- **Editar e excluir em toda lista** (regra de 2026-12-18): agendamento aberto,
  lançamento manual do caixa, cliente, serviço e profissional têm **Editar** e
  **Excluir** no próprio cartão/linha, sempre com confirmação explicando o efeito.
- **Registro automático não se edita direto**: lançamento de atendimento concluído
  e despesa de comissão paga aparecem no caixa como "automático", com a origem e
  botão para a tela certa (Ver agendamento / Ver comissões). Para corrigir valor:
  excluir o agendamento concluído na Agenda **estorna caixa e comissão juntos** e
  concluir de novo — mas só **antes** de pagar a comissão; depois de paga, a
  exclusão é bloqueada com explicação (ajuste manual no caixa).
- **Excluir com histórico é protegido**: cliente com agendamentos/fiado não exclui
  (caminho: excluir os agendamentos antes); serviço/profissional já usado não
  exclui, oferece **desativar** (some da agenda e do link, histórico e comissão a
  pagar continuam). Excluir "faltou" retira a falta do cadastro; "Reabrir" também.
- **Falta registrada** soma no cadastro do cliente; com 2+ faltas a agenda alerta.
- Horário ocupado do profissional fica bloqueado no agendamento (balcão e link),
  respeitando a duração de cada serviço.
- Cobrança e lembrete são **organizados pelo WhatsApp**: o sistema prepara a
  mensagem com nome e valor, o dono confere e envia **um a um**. Sem disparo em lote.
- Profissional não tem login próprio neste modelo: só o dono acessa (como no plano
  Essencial vendido).

## Como publicar (GitHub Desktop + Vercel)

1. Crie um repositório novo no GitHub (ex.: `gestao-essencial`) e clone pelo GitHub Desktop.
2. Abra o pacote `gestao-essencial.zip`, selecione **os arquivos de dentro**
   (Ctrl+A) e cole **dentro da pasta do clone**, substituindo o que houver.
   Não copie a pasta inteira por cima — só o conteúdo.
3. No GitHub Desktop: Commit to `main` → **Push origin**.
4. Na Vercel: Add New → Project → importe o repositório → Deploy (sem build,
   é site estático: Framework Preset "Other", sem comando de build).
5. Abra o link gerado no celular, confira a agenda e teste concluir um atendimento.
   O link do cliente é o mesmo endereço com `?agendar` no final.

Publicar não é validar: depois do deploy, testar no aparelho agenda → concluir →
caixa → comissões e o link do cliente.

## Arquivos

- `index.html`, `styles.css`, `app.js` — o sistema inteiro (sem build).
- `manifest.webmanifest`, `sw.js`, `icons/` — instalável no celular (PWA) e
  funciona offline depois da primeira abertura.
- Dados de exemplo: Salão Bela Vista (3 profissionais, 8 serviços, 8 clientes,
  agenda de hoje/amanhã, fiado em aberto). Telefones são fictícios.

## Limitações honestas do modelo

- Dados ficam **só no aparelho** de quem abre (localStorage): trocar de celular
  sem a versão em nuvem perde os dados; o link do cliente só grava na agenda
  quando aberto no mesmo aparelho/navegador do dono (na versão vendida, nuvem
  resolve os dois).
- Sem login, sem cobrança de assinatura e sem bloqueio por inadimplência —
  entram na versão em nuvem sobre a base do ContemplaPro.
- Horários de funcionamento fixos (08:00–18:30, pausa 12:00–13:00) e sem
  estoque neste modelo; ajustáveis por cliente na adaptação.

## Auditoria 2026-12-19 — banner de demonstração
- Banner permanente conferido em todas as telas do dono (agenda, caixa, clientes, comissões, relatórios, ajustes): "Demonstração com dados de exemplo, só neste aparelho e sem login. No plano pago: login da equipe e dados na nuvem." + botão **Assinar no WhatsApp** (wa.me/5511952316451).
- O banner **não** aparece na tela de agendamento do cliente (`?agendar`).
- Cache `gestao-essencial-v5-banner-demonstracao` para forçar a atualização no aparelho.

## Correção 2026-12-21 — sem promessa de backup (v21)
- Banner sem "backup automático" (backup ainda não ativo/provado): "No plano pago (R$ 79/mês, sem IA): login da equipe e dados na nuvem. Quer inteligência artificial? É o Gestão Pro, com Analisar IA PRO incluída."
- Cache `gestao-essencial-v21-sem-backup`. Sem IA no Essencial.

## Fase 1 de automações (v22) — fila "Hoje precisa de você", sem IA
- **Data local corrigida**: "hoje" usa a data do aparelho (antes UTC virava o dia à noite no Brasil).
- Fila única no topo da Agenda de hoje, montada por regra e sem duplicar: confirmar horários de hoje/amanhã, fiado antigo (3+ dias) e promessa vencida, comissão a pagar pelo **saldo total** do profissional e maior buraco na agenda. Cada cartão com **Aprovar / Editar / Ignorar** (ignorar lembra amanhã; essenciais primeiro, resto em "ver detalhes").
- Confirmação e cobrança de fiado: texto pronto editável por idade da dívida, abre o WhatsApp para envio **manual, um a um**; abrir registra a **tentativa** (nunca conta como enviado) e dá para registrar a **promessa** de pagamento — o cartão some até a data e volta se vencer. Receber fiado e pagar comissão continuam confirmação manual.
- Próxima ação escrita em cada cartão; atalhos diretos (+ Agendar, Caixa/fiado, Comissões); buraco aprova já com agendamento preenchido.
- Cliente reconhecido pelo telefone no balcão (não duplica cadastro) e serviço/profissional preenchidos pelo último atendimento, editáveis.
- Continua **sem IA** (nenhum botão ou pergunta de IA) e R$ 79/mês. Cache `gestao-essencial-v22-fase1-hoje`.
- Teto da demonstração: dados só neste aparelho; a fila só roda com o sistema aberto. Link do cliente e sincronização são da versão em nuvem.

## Correção auditoria 2026-12-25 (v24) — rótulos coerentes e data dd/mm/aaaa
- Definição única em Relatórios, Comissões, PDF e CSV: "atendimentos concluídos" = todos os feitos no período, inclusive fiado; "atendimentos recebidos" = só os pagos, e é neles que a comissão conta; fiado em aberto fica sem comissão até o cliente pagar. Relatórios mostra a quebra (concluídos — recebidos, em fiado aberto) e Comissões reconcilia o período, sem o mesmo rótulo para contas diferentes.
- Campo de data sempre dd/mm/aaaa na tela (novo agendamento, promessa de fiado, lançamento manual, período personalizado do relatório): campo texto com máscara e validação, porque o campo nativo segue o idioma do navegador (12/25/2026 em inglês). Exportações já saíam dd/mm/aaaa e continuam batendo com a tela.
- Continua **sem IA** e R$ 79/mês. Cache `gestao-essencial-v24-rotulos-datas-br`.

## Correção auditoria 2026-12-26 (v25) — banner honesto
- Banner da demonstração diz o que acontece de verdade: alterações salvas só neste aparelho, nada é enviado. Continua **sem IA** e R$ 79/mês. Cache `gestao-essencial-v25-banner-aparelho`.
