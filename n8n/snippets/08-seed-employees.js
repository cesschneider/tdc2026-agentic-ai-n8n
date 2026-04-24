// =====================================================================
// Seed Employees — execute UMA VEZ via Manual Trigger para popular o
// Workflow Static Data com 3 funcionarios fakes ja com historico.
//
// Util para a aula: voce demonstra
//   1. EID-1042 (Marina) — funcionaria recorrente com historico de VPN
//   2. EID-1077 (Carlos) — funcionario novo, primeiro contato
//   3. EID-1099 (Ana)    — usuaria com perfil em outra categoria (Email)
//
// Como rodar:
//   - Crie um workflow vazio com Manual Trigger -> Code (cole este)
//   - Rode 1x. Os 3 perfis vao aparecer em $getWorkflowStaticData.
//   - Verifique entrando no chat com "EID-1042: oi, sou a Marina..."
// =====================================================================

const staticData = $getWorkflowStaticData('global');
staticData.employees = staticData.employees || {};

const now = new Date().toISOString();

// --- Marina: usuaria recorrente com 3 tickets, 2 de VPN
staticData.employees['EID-1042'] = {
  eid: 'EID-1042',
  name: 'Marina Souza',
  department: 'Vendas',
  location: 'Sao Paulo - SP',
  preferences: {
    language: 'pt-BR',
    tone: 'informal',
    preferredChannel: 'chat',
    preferredCallbackTime: 'manha'
  },
  ticketHistory: [
    {
      ticketId: 'TCK-1001', category: 'Acesso', subcategory: 'VPN', priority: 'P3',
      status: 'Resolved', openedAt: '2026-03-12T14:00:00Z',
      summary: 'VPN AnyConnect lenta apos atualizacao do Windows',
      url: 'https://mock-ticketing.local/tickets/TCK-1001'
    },
    {
      ticketId: 'TCK-1018', category: 'Email', subcategory: 'Outlook', priority: 'P3',
      status: 'Resolved', openedAt: '2026-03-28T10:15:00Z',
      summary: 'Outlook nao sincroniza calendario do Teams',
      url: 'https://mock-ticketing.local/tickets/TCK-1018'
    },
    {
      ticketId: 'TCK-1041', category: 'Acesso', subcategory: 'VPN', priority: 'P2',
      status: 'Resolved', openedAt: '2026-04-15T09:12:00Z',
      summary: 'VPN AnyConnect login failed - reset de senha resolveu',
      url: 'https://mock-ticketing.local/tickets/TCK-1041'
    }
  ],
  stats: {
    totalTickets: 3,
    openTickets: 0,
    resolvedTickets: 3,
    topCategories: { 'Acesso': 2, 'Email': 1 }
  },
  interactionSummary:
    'Marina eh do time de Vendas em SP, com perfil reincidente em problemas de VPN AnyConnect ' +
    '(2 ocorrencias em 30 dias). Costuma reportar antes de reunioes externas com clientes. ' +
    'Prefere tom informal e respostas curtas com passo-a-passo numerado.',
  firstSeenAt: '2026-03-12T14:00:00Z',
  lastInteractionAt: '2026-04-15T09:12:00Z'
};

// --- Carlos: funcionario novo, primeiro contato
staticData.employees['EID-1077'] = {
  eid: 'EID-1077',
  name: 'Carlos Mendes',
  department: 'Engenharia',
  location: 'Recife - PE',
  preferences: {
    language: 'pt-BR',
    tone: 'profissional',
    preferredChannel: 'chat',
    preferredCallbackTime: 'tarde'
  },
  ticketHistory: [],
  stats: { totalTickets: 0, openTickets: 0, resolvedTickets: 0, topCategories: {} },
  interactionSummary: 'Funcionario recem-contratado, primeiro contato com o Service Desk.',
  firstSeenAt: now,
  lastInteractionAt: null
};

// --- Ana: usuaria com perfil em outra categoria (Hardware/Impressora)
staticData.employees['EID-1099'] = {
  eid: 'EID-1099',
  name: 'Ana Carolina Lopes',
  department: 'Financeiro',
  location: 'Belo Horizonte - MG',
  preferences: {
    language: 'pt-BR',
    tone: 'formal',
    preferredChannel: 'email',
    preferredCallbackTime: 'qualquer'
  },
  ticketHistory: [
    {
      ticketId: 'TCK-1019', category: 'Hardware', subcategory: 'Impressora', priority: 'P3',
      status: 'Resolved', openedAt: '2026-03-30T11:00:00Z',
      summary: 'Impressora HP do andar 5 sem toner',
      url: 'https://mock-ticketing.local/tickets/TCK-1019'
    },
    {
      ticketId: 'TCK-1033', category: 'Hardware', subcategory: 'Impressora', priority: 'P4',
      status: 'Resolved', openedAt: '2026-04-08T16:30:00Z',
      summary: 'Impressora apresentou erro de papel atolado',
      url: 'https://mock-ticketing.local/tickets/TCK-1033'
    }
  ],
  stats: {
    totalTickets: 2, openTickets: 0, resolvedTickets: 2,
    topCategories: { 'Hardware': 2 }
  },
  interactionSummary:
    'Ana abre tickets recorrentes para a impressora HP do andar 5. Prefere tom formal e ' +
    'historicamente solicita acompanhamento por email mesmo iniciando pelo chat.',
  firstSeenAt: '2026-03-30T11:00:00Z',
  lastInteractionAt: '2026-04-08T16:30:00Z'
};

return [{
  json: {
    seeded: 3,
    employees: Object.keys(staticData.employees),
    note: 'Pronto. Agora abra o chat do workflow 08 e teste com EID-1042, EID-1077 ou EID-1099.'
  }
}];
