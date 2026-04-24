// =====================================================================
// Identify Employee — primeiro node depois do Chat Trigger.
//
// Responsabilidades:
//   1. Tentar extrair um EID (formato "EID-1234") da mensagem atual.
//   2. Se nao achar na mensagem, consultar o cache sessionId -> EID
//      (caso o funcionario ja tenha se identificado em mensagem anterior
//      desta mesma sessao de chat).
//   3. Se EID identificado: carregar (ou criar) o perfil persistente
//      em $getWorkflowStaticData('global').employees[EID].
//   4. Se EID NAO identificado: setar needsEid=true para que o agente
//      SAIBA que precisa pedir o EID antes de qualquer triagem.
//   5. Devolver tudo + um `profileContext` ja formatado em PT-BR
//      pronto para ser injetado no system prompt do Supervisor.
//
// Persistencia: Workflow Static Data ('global') sobrevive a restarts e
// fica salva no banco do n8n. Trocar por Postgres = mover este node
// para Postgres Read/Write (mesma logica).
// =====================================================================

const chatInput = $json.chatInput || '';
const sessionId = $json.sessionId || 'unknown-session';
const staticData = $getWorkflowStaticData('global');
staticData.sessions  = staticData.sessions  || {};
staticData.employees = staticData.employees || {};

// ---- 1. Extrai EID da mensagem (formato EID-1234, EID 1234, eid_1234) -
const eidMatch = chatInput.match(/\bEID[-_\s]?(\d{3,6})\b/i);
const inMessageEid = eidMatch ? `EID-${eidMatch[1]}` : null;

// ---- 2. Resolve EID final (mensagem atual > sessao previa) -----------
const knownEid = staticData.sessions[sessionId] || null;
const eid = inMessageEid || knownEid;

// ---- 3. Persiste sessionId -> EID se acabou de aprender --------------
if (inMessageEid && inMessageEid !== knownEid) {
  staticData.sessions[sessionId] = inMessageEid;
}

// ---- 4. Carrega ou cria perfil ---------------------------------------
function newProfile(eid) {
  return {
    eid,
    name: 'Funcionario',
    department: 'desconhecido',
    location: '-',
    preferences: {
      language: 'pt-BR',
      tone: 'profissional',
      preferredChannel: 'chat',
      preferredCallbackTime: 'qualquer'
    },
    ticketHistory: [],
    stats: {
      totalTickets: 0,
      openTickets: 0,
      resolvedTickets: 0,
      topCategories: {}
    },
    interactionSummary: 'Primeiro contato deste funcionario com o Service Desk via chat.',
    firstSeenAt: new Date().toISOString(),
    lastInteractionAt: null
  };
}

let profile = null;
let needsEid = false;

if (eid) {
  if (!staticData.employees[eid]) {
    staticData.employees[eid] = newProfile(eid);
  }
  profile = staticData.employees[eid];
} else {
  needsEid = true;
}

// ---- 5. Monta profileContext para injetar no system prompt -----------
let profileContext;

if (needsEid) {
  profileContext = [
    '=== ESTADO DA CONVERSA ===',
    'O funcionario AINDA NAO se identificou.',
    '',
    'INSTRUCAO OBRIGATORIA: ANTES de qualquer triagem ou chamada de tool,',
    'pergunte o EID (formato "EID-1234"). Seja cordial mas objetivo.',
    'Exemplo de resposta: "Ola! Para abrir seu chamado preciso do seu EID.',
    'Pode me informar? (formato EID-XXXX)"',
    'NAO chame NENHUMA tool ate ter o EID.',
    '=========================='
  ].join('\n');
} else {
  const recent = (profile.ticketHistory || []).slice(-3).reverse().map(t =>
    `  - ${t.ticketId} | ${t.category}${t.subcategory ? ' > ' + t.subcategory : ''} | ${t.priority} | ${t.status} | ${(t.openedAt || '').slice(0,10)} | ${t.summary || '-'}`
  ).join('\n') || '  - (nenhum ticket anterior)';

  const topCats = Object.entries(profile.stats?.topCategories || {})
    .sort((a,b) => b[1] - a[1])
    .slice(0,3)
    .map(([c,n]) => `${c} (${n}x)`)
    .join(', ') || '-';

  profileContext = [
    '=== PERFIL DO FUNCIONARIO ===',
    `EID: ${profile.eid}`,
    `Nome: ${profile.name}`,
    `Departamento: ${profile.department} | Local: ${profile.location}`,
    '',
    `Preferencias:`,
    `  - idioma: ${profile.preferences.language}`,
    `  - tom de voz: ${profile.preferences.tone}`,
    `  - canal preferido: ${profile.preferences.preferredChannel}`,
    `  - melhor horario: ${profile.preferences.preferredCallbackTime}`,
    '',
    `Estatisticas:`,
    `  - tickets totais: ${profile.stats.totalTickets}`,
    `  - abertos no momento: ${profile.stats.openTickets}`,
    `  - top categorias: ${topCats}`,
    '',
    `Historico recente (3 ultimos):`,
    recent,
    '',
    `Resumo de interacoes anteriores:`,
    `  ${profile.interactionSummary}`,
    '',
    `Ultimo contato: ${profile.lastInteractionAt || 'primeira vez'}`,
    `Cliente desde: ${profile.firstSeenAt?.slice(0,10) || '-'}`,
    '',
    'INSTRUCAO: Use TODO esse contexto para personalizar a triagem.',
    'Se o problema atual lembrar um ticket recente, MENCIONE explicitamente',
    '(\"vi que voce ja teve um problema parecido em DD/MM...\"). Use o tom',
    'definido nas preferencias do funcionario.',
    '============================='
  ].join('\n');
}

// ---- 6. memoryKey: EID se conhecido (memoria cross-sessao por func.) -
//       senao sessionId (memoria so desta sessao de chat efemera)
const memoryKey = eid || `anon-${sessionId}`;

return [{
  json: {
    chatInput,
    sessionId,
    eid,
    needsEid,
    profile,
    profileContext,
    memoryKey
  }
}];
