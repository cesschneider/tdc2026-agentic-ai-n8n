// =====================================================================
// Resumir andamento — pega os intermediateSteps do AI Agent e monta um
// texto humanizado, em PT-BR, que vai junto com a resposta final ao
// usuario no chat. Tambem produz um JSON de auditoria.
//
// IMPORTANTE: o `observation` que o n8n entrega para tools pode chegar em
// QUALQUER um destes formatos, dependendo do tipo de tool e da versao:
//   1. objeto puro:                { category: 'X', ... }
//   2. array de items n8n:         [{ json: { category: 'X', ... } }]
//   3. string JSON:                '{"category":"X",...}'
//   4. string com markdown/codeblock ao redor: '```json\n{...}\n```'
//   5. string com texto + JSON:    'Found result: {...}'
// O `normalize()` abaixo cobre os 5 casos.
// =====================================================================

const out         = $json.output || $json.text || '';
const steps       = $json.intermediateSteps || [];
const sessionId   = $('Chat Trigger').item?.json?.sessionId || 'unknown';
const userMessage = $('Chat Trigger').item?.json?.chatInput  || '';

const icons = {
  classify_category:     'CAT',
  estimate_priority:     'PRI',
  search_knowledge_base: 'KB ',
  draft_user_response:   'MSG',
  create_ticket:         'NEW'
};

// ---- normalize: aceita os 5 formatos possiveis e devolve objeto puro --
function normalize(raw) {
  if (raw == null) return {};
  if (typeof raw === 'object' && !Array.isArray(raw)) {
    // ja eh objeto - mas pode estar embrulhado como { json: {...} }
    if (raw.json && typeof raw.json === 'object') return raw.json;
    return raw;
  }
  if (Array.isArray(raw)) {
    if (!raw.length) return {};
    const first = raw[0];
    return (first && first.json) ? first.json : first;
  }
  if (typeof raw === 'string') {
    // tira fences markdown e tenta parse direto
    let s = raw.trim().replace(/^```(json)?\s*/i, '').replace(/```\s*$/i, '').trim();
    try { return normalize(JSON.parse(s)); } catch (e) { /* fallthrough */ }
    // tenta achar primeiro { ... } valido na string
    const match = s.match(/\{[\s\S]*\}/);
    if (match) {
      try { return normalize(JSON.parse(match[0])); } catch (e) { /* fallthrough */ }
    }
    return { raw: s };
  }
  return { raw };
}

// ---- friendly: gera linha humanizada com fallback explicito ----------
function friendly(toolName, observation) {
  const obs = normalize(observation);
  const has = (k) => obs[k] !== undefined && obs[k] !== null && obs[k] !== '';

  switch (toolName) {
    case 'classify_category': {
      if (!has('category')) return `Classifiquei o chamado (formato de saida nao reconhecido — ver audit).`;
      const cat = obs.category;
      const sub = obs.subcategory || '-';
      const conf = typeof obs.confidence === 'number'
        ? ` (confianca ${(obs.confidence * 100).toFixed(0)}%)`
        : '';
      return `Classifiquei como **${cat} > ${sub}**${conf}.`;
    }
    case 'estimate_priority': {
      if (!has('priority')) return `Estimei prioridade (formato de saida nao reconhecido — ver audit).`;
      const i = obs.impact   || '-';
      const u = obs.urgency  || '-';
      return `Defini prioridade **${obs.priority}** (impacto ${i} x urgencia ${u}).`;
    }
    case 'search_knowledge_base': {
      const docs = obs.documents || obs.results || obs.items || (Array.isArray(obs) ? obs : []);
      const titles = (Array.isArray(docs) ? docs : [])
        .map(d => (d && (d.metadata?.title || d.title || d.pageContent?.split('\n')[0])))
        .filter(Boolean);
      return titles.length
        ? `Achei ${titles.length} artigo(s) na base: ${titles.map(t=>`\`${t}\``).join(', ')}.`
        : 'Busquei na base de conhecimento (sem resultado direto ou formato nao reconhecido).';
    }
    case 'draft_user_response':
      return has('responseDraft') || has('draft') || has('response')
        ? 'Redigi um rascunho de resposta empatica em PT-BR.'
        : 'Tentei redigir resposta (formato de saida nao reconhecido — ver audit).';
    case 'create_ticket':
      return has('ticketId')
        ? `Abri o ticket **${obs.ticketId}** (${obs.status || 'Open'}). Acompanhe em ${obs.url || '-'}.`
        : 'Tentei criar o ticket mas o mock nao confirmou (ver audit).';
    default:
      return `Executei \`${toolName}\`.`;
  }
}

// ---- 1. Resumo humanizado --------------------------------------------
const toolLines = steps.map((step, i) => {
  const toolName = step?.action?.tool || step?.tool || 'unknown';
  const obs      = step?.observation ?? step?.result ?? '';
  const tag      = icons[toolName] || '*';
  return `${i + 1}. [${tag}] ${friendly(toolName, obs)}`;
});

const summary = [
  out.trim(),
  '',
  '---',
  '**Andamento da triagem:**',
  toolLines.length ? toolLines.join('\n') : '_(sem chamadas de tools nesta interacao — apenas conversa)_',
  '',
  `_sessao ${String(sessionId).slice(0,8)} • ${steps.length} passo(s) ReAct_`
].join('\n');

// ---- 2. JSON de auditoria (com observation CRU para depurar) ---------
const lastTicket = (() => {
  const tk = [...steps].reverse().find(s => (s?.action?.tool || s?.tool) === 'create_ticket');
  if (!tk) return null;
  const o = normalize(tk.observation ?? tk.result);
  return { ticketId: o.ticketId, status: o.status, url: o.url };
})();

return [{
  json: {
    output: summary,
    audit: {
      sessionId,
      userMessage,
      stepCount: steps.length,
      tools: steps.map(s => ({
        tool: s?.action?.tool || s?.tool,
        input: s?.action?.toolInput ?? s?.input,
        observationType: typeof (s?.observation ?? s?.result),
        observationRawPreview: typeof (s?.observation ?? s?.result) === 'string'
          ? String(s?.observation ?? s?.result).slice(0, 400)
          : JSON.stringify(s?.observation ?? s?.result).slice(0, 400),
        observationParsed: normalize(s?.observation ?? s?.result)
      })),
      ticket: lastTicket
    }
  }
}];
