// =====================================================================
// Update Profile — roda DEPOIS do Resumir Andamento.
//
// Recebe o output do Resumir (que tem .audit com detalhes de cada tool
// chamada pelo agente) e atualiza o perfil persistente do funcionario:
//   - se um ticket foi criado (audit.ticket), faz append em ticketHistory
//   - bump em stats (totalTickets, openTickets, topCategories)
//   - bump em lastInteractionAt
//   - mantem ticketHistory limitado a 20 entradas (FIFO)
//
// Atualizacao do interactionSummary (resumo semantico por LLM) eh
// opcional e fica desligada por padrao — ver bloco no fim para ligar
// usando uma chamada Haiku via $http.
// =====================================================================

const ident = $('Identify Employee').item.json;

if (!ident.eid || ident.needsEid) {
  // Sem EID, nada pra atualizar — passa o output adiante intacto.
  return [{ json: $json }];
}

const audit       = $json.audit || {};
const staticData  = $getWorkflowStaticData('global');
staticData.employees = staticData.employees || {};
const profile     = staticData.employees[ident.eid] || ident.profile;

if (!profile) {
  return [{ json: $json }];
}

// ---- 1. Se um ticket foi criado nesta interacao, registra no historico
const ticket = audit.ticket;
if (ticket && ticket.ticketId) {
  const tools = audit.tools || [];
  const cls   = tools.find(t => t.tool === 'classify_category')?.observationParsed || {};
  const pri   = tools.find(t => t.tool === 'estimate_priority')?.observationParsed || {};

  const entry = {
    ticketId:    ticket.ticketId,
    category:    cls.category    || 'desconhecido',
    subcategory: cls.subcategory || '',
    priority:    pri.priority    || 'P3',
    status:      ticket.status   || 'Open',
    openedAt:    new Date().toISOString(),
    summary:     (audit.userMessage || '').slice(0, 140),
    url:         ticket.url      || ''
  };

  profile.ticketHistory = profile.ticketHistory || [];
  profile.ticketHistory.push(entry);
  if (profile.ticketHistory.length > 20) profile.ticketHistory.shift();

  // ---- 2. Atualiza estatisticas
  profile.stats = profile.stats || { totalTickets:0, openTickets:0, resolvedTickets:0, topCategories:{} };
  profile.stats.totalTickets++;
  profile.stats.openTickets++;
  const catKey = entry.category;
  profile.stats.topCategories[catKey] = (profile.stats.topCategories[catKey] || 0) + 1;
}

// ---- 3. Bump no timestamp da interacao
profile.lastInteractionAt = new Date().toISOString();

// ---- 4. (OPCIONAL) Refresh do interactionSummary com Haiku ----------
// Para ligar: descomente o bloco abaixo. Vai custar 1 chamada Haiku
// por turno (~$0.0001). Ideal para producao, evite em demo ao vivo.
//
// const ANTHROPIC_KEY = $env.ANTHROPIC_API_KEY;
// if (ANTHROPIC_KEY && ticket?.ticketId) {
//   const msgs = [
//     { role: 'user', content:
//       `Voce mantem um resumo curto (max 3 frases) sobre um funcionario de Service Desk.\n` +
//       `Resumo atual:\n"""${profile.interactionSummary}"""\n\n` +
//       `Nova interacao agora:\n- Mensagem: ${audit.userMessage}\n- Ticket: ${ticket.ticketId} (${entry?.category} ${entry?.priority})\n\n` +
//       `Devolva APENAS o novo resumo atualizado, em PT-BR, max 3 frases, descrevendo padroes de comportamento e categorias recorrentes.`
//     }
//   ];
//   try {
//     const r = await this.helpers.httpRequest({
//       method: 'POST',
//       url: 'https://api.anthropic.com/v1/messages',
//       headers: {
//         'x-api-key': ANTHROPIC_KEY,
//         'anthropic-version': '2023-06-01',
//         'content-type': 'application/json'
//       },
//       body: { model: 'claude-haiku-4-5', max_tokens: 200, messages: msgs }
//     });
//     profile.interactionSummary = r.content?.[0]?.text?.trim() || profile.interactionSummary;
//   } catch (e) { /* mantem resumo anterior */ }
// }

// ---- 5. Persiste de volta
staticData.employees[ident.eid] = profile;

// ---- 6. Apenda uma linha "memoria atualizada" no output visivel
const memoryNote = `\n_perfil ${ident.eid} atualizado: ${profile.stats.totalTickets} ticket(s), ${profile.stats.openTickets} aberto(s)_`;

return [{
  json: {
    ...$json,
    output: ($json.output || '') + memoryNote,
    audit: {
      ...audit,
      profileSnapshot: {
        eid: profile.eid,
        totalTickets: profile.stats.totalTickets,
        openTickets: profile.stats.openTickets,
        topCategories: profile.stats.topCategories,
        lastInteractionAt: profile.lastInteractionAt,
        ticketHistoryLength: profile.ticketHistory.length
      }
    }
  }
}];
