// Gera o documento .docx da aula.
// Execute em /sessions/elegant-busy-gauss/mnt/outputs/docx-build (onde docx esta instalado):
//   node /sessions/elegant-busy-gauss/mnt/TDC\ Agentic\ AI\ with\ n8n/scripts/build-docx.js
const fs = require('fs');
const path = require('path');
const {
  Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell,
  HeadingLevel, AlignmentType, LevelFormat, BorderStyle, WidthType, ShadingType,
  PageBreak, Header, Footer, PageNumber, TableOfContents, TabStopType, TabStopPosition,
  ExternalHyperlink, PageOrientation
} = require('docx');

const OUT = process.argv[2] || '/sessions/elegant-busy-gauss/mnt/TDC Agentic AI with n8n/docs/Aula-TDC-Triagem-Tickets.docx';

const NAVY = '1E2761';
const ICE  = 'CADCFC';
const GRAY = '6B7280';
const ACCENT = 'F96167';
const CODEBG = 'F3F4F6';

// ---------- helpers ----------
const p = (text, opts = {}) => new Paragraph({
  spacing: { before: 80, after: 80 },
  children: [new TextRun({ text, font: 'Arial', size: 22, ...opts })]
});

const h = (text, level) => new Paragraph({
  heading: level,
  spacing: { before: 280, after: 140 },
  children: [new TextRun({ text, font: 'Arial', bold: true, color: NAVY, size: level === HeadingLevel.HEADING_1 ? 36 : level === HeadingLevel.HEADING_2 ? 28 : 24 })]
});

const bullet = (text, lvl = 0) => new Paragraph({
  numbering: { reference: 'bullets', level: lvl },
  spacing: { before: 40, after: 40 },
  children: [new TextRun({ text, font: 'Arial', size: 22 })]
});

const numbered = (text, lvl = 0) => new Paragraph({
  numbering: { reference: 'numbers', level: lvl },
  spacing: { before: 40, after: 40 },
  children: [new TextRun({ text, font: 'Arial', size: 22 })]
});

const codeBlock = (text) => {
  const lines = text.split('\n');
  const runs = [];
  lines.forEach((line, i) => {
    runs.push(new TextRun({ text: line, font: 'Consolas', size: 18 }));
    if (i < lines.length - 1) runs.push(new TextRun({ break: 1, font: 'Consolas', size: 18 }));
  });
  // Render code block as a single-cell table (cell borders ARE schema-correct in docx-js).
  return new Table({
    width: { size: 9026, type: WidthType.DXA },
    columnWidths: [9026],
    rows: [new TableRow({ children: [new TableCell({
      width: { size: 9026, type: WidthType.DXA },
      shading: { fill: CODEBG, type: ShadingType.CLEAR, color: 'auto' },
      margins: { top: 120, bottom: 120, left: 200, right: 200 },
      borders: {
        top:    { style: BorderStyle.SINGLE, size: 4, color: ICE },
        bottom: { style: BorderStyle.SINGLE, size: 4, color: ICE },
        left:   { style: BorderStyle.SINGLE, size: 4, color: ICE },
        right:  { style: BorderStyle.SINGLE, size: 4, color: ICE }
      },
      children: [new Paragraph({ spacing: { before: 0, after: 0 }, children: runs })]
    })]})]
  });
};

const callout = (label, text, color = ACCENT) => new Table({
  width: { size: 9026, type: WidthType.DXA },
  columnWidths: [9026],
  rows: [new TableRow({ children: [new TableCell({
    width: { size: 9026, type: WidthType.DXA },
    margins: { top: 120, bottom: 120, left: 200, right: 200 },
    shading: { fill: 'FFF6F6', type: ShadingType.CLEAR, color: 'auto' },
    borders: {
      top:    { style: BorderStyle.SINGLE, size: 4, color: 'FFFFFF' },
      bottom: { style: BorderStyle.SINGLE, size: 4, color: 'FFFFFF' },
      left:   { style: BorderStyle.SINGLE, size: 24, color: color },
      right:  { style: BorderStyle.SINGLE, size: 4, color: 'FFFFFF' }
    },
    children: [
      new Paragraph({ spacing: { before: 0, after: 60 }, children: [
        new TextRun({ text: label, font: 'Arial', bold: true, color: color, size: 22 })
      ]}),
      new Paragraph({ spacing: { before: 0, after: 0 }, children: [
        new TextRun({ text: text, font: 'Arial', size: 20 })
      ]})
    ]
  })]})]
});

const link = (text, url) => new ExternalHyperlink({
  link: url,
  children: [new TextRun({ text, style: 'Hyperlink', font: 'Arial', size: 22 })]
});

const cell = (text, opts = {}) => new TableCell({
  width: { size: opts.w || 4513, type: WidthType.DXA },
  shading: opts.fill ? { fill: opts.fill, type: ShadingType.CLEAR, color: 'auto' } : undefined,
  margins: { top: 80, bottom: 80, left: 120, right: 120 },
  borders: {
    top:    { style: BorderStyle.SINGLE, size: 1, color: 'CCCCCC' },
    bottom: { style: BorderStyle.SINGLE, size: 1, color: 'CCCCCC' },
    left:   { style: BorderStyle.SINGLE, size: 1, color: 'CCCCCC' },
    right:  { style: BorderStyle.SINGLE, size: 1, color: 'CCCCCC' }
  },
  children: (Array.isArray(text) ? text : [text]).map(t => new Paragraph({
    children: [new TextRun({ text: t, font: 'Arial', size: 20, bold: !!opts.bold, color: opts.color })]
  }))
});

const buildTable = (rows, widths) => new Table({
  width: { size: widths.reduce((a, b) => a + b, 0), type: WidthType.DXA },
  columnWidths: widths,
  rows: rows.map((row, i) => new TableRow({
    children: row.map((c, j) => cell(c, { w: widths[j], fill: i === 0 ? NAVY : undefined, bold: i === 0, color: i === 0 ? 'FFFFFF' : undefined }))
  }))
});

// ---------- document body ----------
const children = [];

// COVER
children.push(
  new Paragraph({ spacing: { before: 1800, after: 200 }, alignment: AlignmentType.CENTER,
    children: [new TextRun({ text: 'TDC — Agentic AI com n8n', font: 'Arial', bold: true, size: 28, color: GRAY })] }),
  new Paragraph({ spacing: { before: 0, after: 120 }, alignment: AlignmentType.CENTER,
    children: [new TextRun({ text: 'Triagem Inteligente de Tickets Internos', font: 'Arial', bold: true, size: 56, color: NAVY })] }),
  new Paragraph({ spacing: { before: 0, after: 600 }, alignment: AlignmentType.CENTER,
    children: [new TextRun({ text: 'Padrao ReAct multi-agente em 1 hora — roteiro hands-on', font: 'Arial', italics: true, size: 28, color: GRAY })] }),
  new Paragraph({ alignment: AlignmentType.CENTER,
    children: [new TextRun({ text: 'Para profissionais tecnicos com conhecimento intermediario em IA e n8n', font: 'Arial', size: 22 })] }),
  new Paragraph({ alignment: AlignmentType.CENTER, spacing: { before: 1200 },
    children: [new TextRun({ text: 'Stack: n8n 1.70+  •  Claude Sonnet 4.6  •  Claude Haiku 4.5  •  Simple Vector Store  •  Mock Jira/ServiceNow', font: 'Arial', size: 20, color: GRAY })] }),
  new Paragraph({ children: [new PageBreak()] })
);

// SUMARIO
children.push(h('Sumario', HeadingLevel.HEADING_1));
children.push(new TableOfContents('Sumario', { hyperlink: true, headingStyleRange: '1-3' }));
children.push(new Paragraph({ children: [new PageBreak()] }));

// 1. INTRODUCAO
children.push(h('1. Introducao (5 min)', HeadingLevel.HEADING_1));
children.push(h('1.1 Contexto e problema', HeadingLevel.HEADING_2));
children.push(p('Funcionarios abrem chamados internos com descricoes confusas, faltando contexto, prioridade e classificacao. O time de service desk gasta de 30% a 50% do tempo apenas triando, classificando e roteando — um trabalho repetitivo, com baixo valor cognitivo e altamente automatizavel.'));
children.push(p('Nesta aula vamos construir, do zero, um sistema agentico multi-agente que recebe um chamado em linguagem natural e devolve um ticket totalmente estruturado, classificado, priorizado, com contexto da base de conhecimento e uma resposta inicial ao usuario.'));

children.push(h('1.2 O que e IA Agentica', HeadingLevel.HEADING_2));
children.push(p('Um sistema de IA Agentica difere de um chatbot tradicional em tres aspectos:'));
children.push(bullet('Tem um objetivo de alto nivel (em vez de responder a uma unica pergunta).'));
children.push(bullet('Decide dinamicamente quais ferramentas chamar para alcancar o objetivo.'));
children.push(bullet('Itera em ciclos de raciocinio e acao ate produzir um resultado consolidado.'));

children.push(h('1.3 O padrao ReAct (Reason + Act + Observe)', HeadingLevel.HEADING_2));
children.push(p('ReAct (Yao et al., 2023) intercala raciocinio textual com acoes externas:'));
children.push(numbered('Thought — o modelo descreve em texto qual o proximo passo.'));
children.push(numbered('Action — chama uma tool com parametros estruturados.'));
children.push(numbered('Observation — recebe o resultado da tool e incorpora ao contexto.'));
children.push(numbered('Repete ate ter informacao suficiente, entao emite Final Answer.'));
children.push(callout('Por que ReAct?', 'Sem raciocinio explicito, o modelo tende a "alucinar" parametros. Sem acao, ele fica preso ao seu conhecimento estatico. ReAct combina o melhor dos dois mundos e e o padrao por tras de praticamente todos os agentes em producao hoje.'));

children.push(h('1.4 Por que multi-agente especialista?', HeadingLevel.HEADING_2));
children.push(p('Em vez de um unico prompt gigantesco, dividimos a tarefa em agentes pequenos e especialistas. Vantagens:'));
children.push(bullet('Cada agente tem prompt curto e foco unico — menos alucinacao.'));
children.push(bullet('Modelos diferentes para cada papel (Haiku barato para classificar, Sonnet para redigir).'));
children.push(bullet('Saida estruturada (JSON Schema) por agente — facil de testar.'));
children.push(bullet('Trocar um agente nao quebra os demais — arquitetura desacoplada.'));

children.push(new Paragraph({ children: [new PageBreak()] }));

// 2. ARQUITETURA
children.push(h('2. Arquitetura da solucao (5 min)', HeadingLevel.HEADING_1));
children.push(h('2.1 Visao de componentes', HeadingLevel.HEADING_2));
children.push(buildTable([
  ['Componente', 'Papel', 'Modelo / tipo'],
  ['Webhook', 'Recebe o ticket bruto via POST', 'n8n core'],
  ['Normalizar Entrada', 'Sanitiza e valida o payload', 'Code node (JS)'],
  ['Supervisor ReAct', 'Orquestra os 5 agentes em loop ReAct', 'Claude Sonnet 4.6'],
  ['Agente Classificador', 'Define categoria/subcategoria', 'Claude Haiku 4.5 + JSON Schema'],
  ['Agente Prioridade', 'Estima P1-P4 por matriz Impacto x Urgencia', 'Claude Haiku 4.5 + JSON Schema'],
  ['Agente KB', 'Busca contexto na base interna', 'Simple Vector Store + Embeddings'],
  ['Agente Resposta', 'Redige rascunho empatico em PT-BR', 'Claude Sonnet 4.6'],
  ['Agente Executor', 'Cria o ticket no destino', 'HTTP Request Tool (mock)']
], [2200, 4500, 2700]));

children.push(h('2.2 Como o Supervisor decide', HeadingLevel.HEADING_2));
children.push(p('O Supervisor recebe o ticket bruto, registra as 5 tools (4 sub-workflows + 1 HTTP) e itera no loop ReAct. A cada turno o modelo escolhe a proxima tool a chamar com base no que ja sabe. Quando todos os campos do ticket final estao preenchidos, emite o Final Answer em JSON.'));
children.push(callout('Modelagem do prompt', 'O prompt do Supervisor explicitamente nomeia o padrao ReAct, lista as tools disponiveis, sugere uma ordem (mas permite o modelo ajustar), e exige saida em JSON sem markdown. Esses 4 elementos sao a chave para um agente confiavel.'));

children.push(new Paragraph({ children: [new PageBreak()] }));

// 3. SETUP
children.push(h('3. Setup do ambiente (5 min)', HeadingLevel.HEADING_1));
children.push(h('3.1 Pre-requisitos', HeadingLevel.HEADING_2));
children.push(bullet('Docker 24+ instalado.'));
children.push(bullet('Conta Anthropic com API key (claude-sonnet-4-6 e claude-haiku-4-5).'));
children.push(bullet('Conta OpenAI com API key (apenas para text-embedding-3-small).'));
children.push(bullet('Endpoint mock criado em https://webhook.site (gratuito).'));

children.push(h('3.2 Subir o n8n', HeadingLevel.HEADING_2));
children.push(codeBlock(`docker run -it --rm \\
  --name n8n \\
  -p 5678:5678 \\
  -e N8N_SECURE_COOKIE=false \\
  -e N8N_RUNNERS_ENABLED=true \\
  -e MOCK_TICKET_WEBHOOK_URL="https://webhook.site/SUA-URL-AQUI" \\
  -v n8n_data:/home/node/.n8n \\
  n8nio/n8n:latest`));

children.push(p('Acesse http://localhost:5678, crie o usuario local e configure as credenciais Anthropic e OpenAI em Settings > Credentials.'));

children.push(h('3.3 Importar os workflows do repositorio', HeadingLevel.HEADING_2));
children.push(p('Importe os arquivos JSON da pasta n8n/ na seguinte ordem:'));
children.push(numbered('05-kb-seeder-workflow.json — popula a base de conhecimento.'));
children.push(numbered('02-classifier-subworkflow.json — Agente Classificador.'));
children.push(numbered('03-priority-subworkflow.json — Agente Prioridade.'));
children.push(numbered('04-response-subworkflow.json — Agente Resposta.'));
children.push(numbered('01-supervisor-workflow.json — Supervisor (importar por ultimo, precisa dos IDs).'));

children.push(callout('Atencao', 'Apos importar, edite os 3 nodes Tool: <agente> dentro do Supervisor para apontar ao ID real de cada sub-workflow. n8n nao consegue resolver os placeholders REPLACE_WITH_*_WF_ID automaticamente.'));

children.push(new Paragraph({ children: [new PageBreak()] }));

// 4. MODULO 1 — Webhook
children.push(h('4. Modulo 1 — Webhook + Normalizar Entrada (5 min)', HeadingLevel.HEADING_1));
children.push(p('Vamos construir o workflow do zero (mesmo tendo o JSON pronto, queremos que os alunos entendam cada peca). Crie um New Workflow no n8n e arraste os nodes a seguir.'));

children.push(h('4.1 Node: Webhook', HeadingLevel.HEADING_2));
children.push(bullet('HTTP Method: POST'));
children.push(bullet('Path: ticket-triage'));
children.push(bullet('Response Mode: Using Respond to Webhook node'));

children.push(h('4.2 Node: Code (Normalizar Entrada)', HeadingLevel.HEADING_2));
children.push(p('Cole o codigo abaixo. Ele sanitiza o payload e garante limites de tamanho — uma boa pratica para evitar prompts gigantes acidentais.'));
children.push(codeBlock(`const input = $json.body || $json;
return [{ json: {
  author: input.author || 'desconhecido',
  email: input.email || 'na@empresa.com',
  subject: (input.subject || '').slice(0, 200),
  body: (input.body || '').slice(0, 4000),
  openedAt: input.openedAt || new Date().toISOString(),
  raw: input
}}];`));

children.push(h('4.3 Teste rapido', HeadingLevel.HEADING_2));
children.push(p('Use o curl abaixo (ja incluso em samples/curl-test.sh) com o webhook em modo Test para validar a normalizacao antes de adicionar IA.'));
children.push(codeBlock(`curl -X POST http://localhost:5678/webhook-test/ticket-triage \\
  -H "Content-Type: application/json" \\
  -d @samples/payload-exemplo.json | jq .`));

children.push(new Paragraph({ children: [new PageBreak()] }));

// 5. MODULO 2 — Supervisor
children.push(h('5. Modulo 2 — Supervisor ReAct + Claude (10 min)', HeadingLevel.HEADING_1));
children.push(p('Agora o coracao do sistema: o agente que decide tudo.'));

children.push(h('5.1 Node: AI Agent', HeadingLevel.HEADING_2));
children.push(bullet('Tipo: AI Agent (LangChain).'));
children.push(bullet('Prompt Type: Define.'));
children.push(bullet('System Message: enquadra o papel ReAct e regras de saida.'));
children.push(bullet('Max Iterations: 12 (suficiente para 5 tools + alguns retries).'));
children.push(bullet('Return Intermediate Steps: ON (essencial para debug e demo).'));

children.push(h('5.2 System Message do Supervisor', HeadingLevel.HEADING_2));
children.push(codeBlock(`Voce eh um Supervisor ReAct para triagem de tickets internos.
Pense passo a passo. Use as tools registradas. Nao invente valores
- se faltar informacao chame a tool correspondente.
Sempre devolva o JSON final estruturado.`));

children.push(h('5.3 User Prompt do Supervisor (extracto)', HeadingLevel.HEADING_2));
children.push(p('O prompt completo esta no Apendice A. Os pontos-chave sao:'));
children.push(bullet('Declarar explicitamente o padrao ReAct.'));
children.push(bullet('Sugerir uma ordem de tools (mas permitir o modelo ajustar).'));
children.push(bullet('Especificar o schema do JSON final, sem markdown.'));
children.push(bullet('Injetar autor, assunto, descricao e timestamp do ticket.'));

children.push(h('5.4 Conectar o modelo Claude Sonnet 4.6', HeadingLevel.HEADING_2));
children.push(bullet('Adicione o node Anthropic Chat Model.'));
children.push(bullet('Model: claude-sonnet-4-6.'));
children.push(bullet('Temperature: 0.2 (baixa para decisoes estaveis).'));
children.push(bullet('Max Tokens: 4096.'));
children.push(bullet('Conecte a saida ai_languageModel ao Supervisor.'));

children.push(callout('Dica', 'Sempre use temperatura baixa (0.0-0.3) em agentes orquestradores. Reserve temperaturas mais altas (0.4-0.7) para agentes redatores como o Resposta.'));

children.push(new Paragraph({ children: [new PageBreak()] }));

// 6. MODULO 3 — Agentes especialistas
children.push(h('6. Modulo 3 — Agentes Especialistas (15 min)', HeadingLevel.HEADING_1));
children.push(p('Cada agente especialista vive em um sub-workflow separado, exposto ao Supervisor como Tool: Workflow. Isso permite testar e versionar cada agente isoladamente.'));

children.push(h('6.1 Agente Classificador', HeadingLevel.HEADING_2));
children.push(p('Cria um sub-workflow novo com Execute Workflow Trigger -> AI Agent -> Anthropic Chat Model + Structured Output Parser.'));
children.push(p('Modelo: Claude Haiku 4.5 (barato, rapido, suficiente para classificacao).'));
children.push(p('JSON Schema esperado:'));
children.push(codeBlock(`{
  "category": "Hardware|Software|Acesso|Rede|RH|Financeiro|Facilities|Outros",
  "subcategory": "string",
  "confidence": 0.0-1.0
}`));

children.push(h('6.2 Agente Prioridade', HeadingLevel.HEADING_2));
children.push(p('Mesma estrutura do Classificador, mas com a matriz Impacto x Urgencia no prompt:'));
children.push(buildTable([
  ['Impacto \\\\ Urgencia', 'H', 'M', 'L'],
  ['H', 'P1', 'P2', 'P3'],
  ['M', 'P2', 'P3', 'P4'],
  ['L', 'P3', 'P4', 'P4']
], [2400, 2200, 2200, 2200]));

children.push(h('6.3 Agente Resposta', HeadingLevel.HEADING_2));
children.push(p('Modelo: Claude Sonnet 4.6 (qualidade textual importa). Temperatura 0.4. Recebe categoria, prioridade e contexto da KB e produz um rascunho de 4-6 paragrafos curtos em PT-BR.'));

children.push(h('6.4 Conectar como Tool no Supervisor', HeadingLevel.HEADING_2));
children.push(p('Para cada sub-workflow, no Supervisor adicione um node Tool: Workflow:'));
children.push(bullet('Name: snake_case (ex: classify_category) — o modelo usara este nome.'));
children.push(bullet('Description: descreva input e output em uma frase.'));
children.push(bullet('Workflow ID: aponte para o sub-workflow.'));
children.push(bullet('Fields: use $fromAI("nome", "descricao", "tipo") para mapear parametros.'));

children.push(callout('$fromAI()', 'A funcao $fromAI() instrui o modelo a preencher esse parametro automaticamente. O segundo argumento eh a descricao que o modelo enxerga ao decidir a chamada.'));

children.push(new Paragraph({ children: [new PageBreak()] }));

// 7. MODULO 4 — KB
children.push(h('7. Modulo 4 — Knowledge Base + Vector Store (5 min)', HeadingLevel.HEADING_1));
children.push(h('7.1 Workflow de seed', HeadingLevel.HEADING_2));
children.push(p('Importe e execute uma vez 05-kb-seeder-workflow.json. Ele insere 8 documentos sinteticos (reset senha, VPN, equipamento, reembolso, holerite, M365, acesso a sistemas, WiFi) no Simple Vector Store em memoria.'));
children.push(callout('Producao', 'O Simple Vector Store eh em memoria — perde dados ao reiniciar. Em producao troque por Qdrant, Pinecone ou Supabase pgvector mantendo o restante do workflow inalterado.'));

children.push(h('7.2 Tool: search_knowledge_base', HeadingLevel.HEADING_2));
children.push(p('No Supervisor adicione o node Tool: Vector Store. Conecte ao Simple Vector Store e ao node Embeddings (OpenAI text-embedding-3-small). topK=3 ja eh suficiente.'));
children.push(p('O Supervisor decide a query semantica automaticamente — sem precisar de prompt adicional.'));

children.push(new Paragraph({ children: [new PageBreak()] }));

// 8. MODULO 5 — Executor
children.push(h('8. Modulo 5 — Agente Executor via HTTP Tool (3 min)', HeadingLevel.HEADING_1));
children.push(p('Adicione no Supervisor o node Tool: HTTP Request:'));
children.push(bullet('Name: create_ticket'));
children.push(bullet('Description: "Cria ticket estruturado no sistema destino. Retorna ticketId, status, url."'));
children.push(bullet('URL: ={{ $env.MOCK_TICKET_WEBHOOK_URL }}'));
children.push(bullet('Method: POST, Body: JSON com $fromAI() em cada campo.'));
children.push(p('Em producao essa unica tool eh o ponto de troca para Jira REST API ou ServiceNow Table API. Nada mais muda no workflow.'));

children.push(new Paragraph({ children: [new PageBreak()] }));

// 9. DEMO
children.push(h('9. Demo end-to-end (5 min)', HeadingLevel.HEADING_1));
children.push(h('9.1 Disparar o webhook', HeadingLevel.HEADING_2));
children.push(codeBlock(`bash samples/curl-test.sh`));
children.push(p('Saida esperada:'));
children.push(codeBlock(`{
  "ticketId": "TCK-1042",
  "category": "Acesso",
  "subcategory": "VPN",
  "priority": "P2",
  "impact": "M",
  "urgency": "H",
  "assigneeQueue": "L2-Conectividade",
  "knowledgeBaseRefs": ["Conexao VPN Cisco AnyConnect"],
  "userResponseDraft": "Ola Marina, confirmamos o recebimento...",
  "reasoningTrace": "VPN + login failed + reuniao com cliente -> P2; KB indica reinstalar certificado."
}`));

children.push(h('9.2 Inspecionar o trace ReAct', HeadingLevel.HEADING_2));
children.push(p('No n8n abra a execucao e clique no node Supervisor. A aba Output -> Intermediate Steps mostra cada Thought, Action e Observation. Use isso para depurar prompts e descobrir loops infinitos cedo.'));

children.push(h('9.3 Verificar o payload no webhook.site', HeadingLevel.HEADING_2));
children.push(p('Abra a URL do webhook.site — voce vera o JSON estruturado pronto para ser consumido pelo Jira/ServiceNow.'));

children.push(new Paragraph({ children: [new PageBreak()] }));

// 10. VARIANTES
children.push(h('10. Variantes e exercicios (2 min)', HeadingLevel.HEADING_1));
children.push(h('10.1 Casos analogos', HeadingLevel.HEADING_2));
children.push(p('O mesmo padrao Supervisor + Especialistas + RAG + Executor se aplica a:'));
children.push(buildTable([
  ['Caso de uso', 'Agentes especialistas'],
  ['Onboarding de novo colaborador', 'Coletor / Verificador / Provisionador IT / Email / Tracker'],
  ['Resposta a RFP comercial', 'Parser edital / Extrator requisitos / KB / Estimador / Redator'],
  ['Reembolso de despesas', 'OCR / Policy checker / Fraud / Approver / Executor'],
  ['Triagem de candidatos', 'Parser CV / Skill matcher / Cultural fit / Agendador / Redator feedback'],
  ['Monitoramento de SLA', 'Coletor metricas / Detector / Correlacionador / Notifier / War-room'],
  ['Compliance de contratos', 'Parser / Clausula checker / Risco / Sugestao / Encaminhador']
], [3500, 5500]));

children.push(h('10.2 Exercicios para casa', HeadingLevel.HEADING_2));
children.push(numbered('Adicione um Agente de Sentimento que detecta tom irritado/frustrado e eleva +1 na prioridade.'));
children.push(numbered('Substitua o Simple Vector Store por Qdrant rodando em Docker.'));
children.push(numbered('Adicione observabilidade: persista o trace ReAct em um banco (Postgres) para auditoria.'));
children.push(numbered('Implemente fallback: se Claude Sonnet falhar 2x, o Supervisor deve degradar para Haiku.'));
children.push(numbered('Substitua o mock por integracao real com Jira Service Management.'));

children.push(new Paragraph({ children: [new PageBreak()] }));

// APENDICE A — Prompts
children.push(h('Apendice A — Prompts dos agentes (referencia)', HeadingLevel.HEADING_1));
children.push(h('A.1 Supervisor', HeadingLevel.HEADING_2));
children.push(codeBlock(`Voce eh um Supervisor de Triagem de Tickets seguindo o padrao ReAct.

## Estrategia
A cada turno: pense em portugues qual o proximo passo, escolha exatamente
uma tool, observe o resultado e decida o proximo passo. Continue ate ter
todos os campos necessarios para o ticket final.

## Ordem recomendada (mas voce pode ajustar)
1. classify_category
2. estimate_priority
3. search_knowledge_base
4. draft_user_response
5. create_ticket

## Saida final (JSON unico, sem markdown)
{ "ticketId", "category", "subcategory", "priority", "impact", "urgency",
  "assigneeQueue", "knowledgeBaseRefs", "userResponseDraft", "reasoningTrace" }`));

children.push(h('A.2 Classificador', HeadingLevel.HEADING_2));
children.push(codeBlock(`Classifique o ticket em UMA categoria e UMA subcategoria.
Categorias: Hardware, Software, Acesso, Rede, RH, Financeiro, Facilities, Outros.
Responda APENAS com JSON valido:
{ "category": "...", "subcategory": "...", "confidence": 0.0-1.0 }`));

children.push(h('A.3 Prioridade', HeadingLevel.HEADING_2));
children.push(codeBlock(`Use a matriz Impacto x Urgencia (ver tabela 6.2).
Impact H se afeta multiplos usuarios, sistema critico ou faturamento.
Urgency H se hoje, prazo regulatorio, ou cliente externo aguardando.
Responda APENAS com JSON:
{ "priority": "P1|P2|P3|P4", "impact": "H|M|L", "urgency": "H|M|L", "justification": "..." }`));

children.push(h('A.4 Resposta', HeadingLevel.HEADING_2));
children.push(codeBlock(`Redija rascunho em PT-BR, tom cordial, max 6 paragrafos curtos:
- Confirme entendimento.
- Explique categoria/prioridade sem jargao.
- Se houver kbContext, sintetize 1-3 passos para o usuario tentar.
- Defina proximos passos do time e SLA esperado:
  P1=4h, P2=8h, P3=1 dia util, P4=3 dias uteis.
Responda APENAS com JSON: { "responseDraft": "..." }`));

children.push(new Paragraph({ children: [new PageBreak()] }));

// APENDICE B — Recursos
children.push(h('Apendice B — Recursos adicionais', HeadingLevel.HEADING_1));

children.push(h('B.1 Documentacao oficial', HeadingLevel.HEADING_2));
const linkLine = (label, url) => new Paragraph({
  numbering: { reference: 'bullets', level: 0 },
  children: [
    new TextRun({ text: label + ' — ', font: 'Arial', size: 22 }),
    link(url, url)
  ]
});
children.push(linkLine('n8n LangChain nodes', 'https://docs.n8n.io/integrations/builtin/cluster-nodes/'));
children.push(linkLine('n8n AI Agent node', 'https://docs.n8n.io/integrations/builtin/cluster-nodes/root-nodes/n8n-nodes-langchain.agent/'));
children.push(linkLine('Anthropic — Building effective agents', 'https://www.anthropic.com/engineering/building-effective-agents'));
children.push(linkLine('Anthropic — Claude models overview', 'https://docs.claude.com/en/docs/about-claude/models/overview'));
children.push(linkLine('LangChain ReAct docs', 'https://python.langchain.com/docs/modules/agents/agent_types/react'));
children.push(linkLine('Paper original ReAct (Yao et al., 2023)', 'https://arxiv.org/abs/2210.03629'));

children.push(h('B.2 Artigos recomendados', HeadingLevel.HEADING_2));
children.push(bullet('Agentic AI with n8n: Building Multi-Agent Workflows — Max Tkachenko (Medium).'));
children.push(bullet('Deep dive into the n8n LangChain nodes — Tom Stevens (Medium).'));
children.push(bullet('Why ReAct beats simple chain-of-thought for tool use — Harrison Chase (LangChain blog).'));
children.push(bullet('From RAG to Agents: the missing middle — Pinecone Engineering blog.'));
children.push(bullet('Designing robust agent loops — lessons from production — Anthropic Engineering blog.'));

children.push(h('B.3 Codigo-fonte de referencia', HeadingLevel.HEADING_2));
children.push(linkLine('n8n self-hosted-ai-starter-kit', 'https://github.com/n8n-io/self-hosted-ai-starter-kit'));
children.push(linkLine('langchain-ai/langgraph', 'https://github.com/langchain-ai/langgraph'));
children.push(linkLine('anthropics/anthropic-cookbook', 'https://github.com/anthropics/anthropic-cookbook'));

children.push(h('B.4 Roteiro proximo nivel', HeadingLevel.HEADING_2));
children.push(p('Quando dominar este padrao, evolua para:'));
children.push(bullet('LangGraph — quando precisar de grafos de estado complexos com ramificacoes condicionais.'));
children.push(bullet('CrewAI — quando quiser agentes com personalidade e negociacao explicita.'));
children.push(bullet('AutoGen — quando precisar de multi-agente conversacional (debate, code review).'));
children.push(bullet('MCP (Model Context Protocol) — para padronizar tools entre diferentes hosts (n8n, Claude Desktop, IDEs).'));

// ---------- styles + numbering + final assembly ----------
const doc = new Document({
  creator: 'Cesar — TDC Agentic AI com n8n',
  title: 'Aula TDC — Triagem Inteligente de Tickets com n8n e ReAct',
  description: 'Roteiro hands-on de 1h para construir um sistema agentico multi-agente no n8n usando o padrao ReAct.',
  styles: {
    default: { document: { run: { font: 'Arial', size: 22 } } },
    paragraphStyles: [
      { id: 'Heading1', name: 'Heading 1', basedOn: 'Normal', next: 'Normal', quickFormat: true,
        run: { size: 36, bold: true, font: 'Arial', color: NAVY },
        paragraph: { spacing: { before: 320, after: 160 }, outlineLevel: 0 } },
      { id: 'Heading2', name: 'Heading 2', basedOn: 'Normal', next: 'Normal', quickFormat: true,
        run: { size: 28, bold: true, font: 'Arial', color: NAVY },
        paragraph: { spacing: { before: 240, after: 120 }, outlineLevel: 1 } },
      { id: 'Heading3', name: 'Heading 3', basedOn: 'Normal', next: 'Normal', quickFormat: true,
        run: { size: 24, bold: true, font: 'Arial', color: NAVY },
        paragraph: { spacing: { before: 200, after: 100 }, outlineLevel: 2 } },
      { id: 'Hyperlink', name: 'Hyperlink', basedOn: 'Normal', quickFormat: true,
        run: { color: '1155CC', underline: { type: 'single' }, font: 'Arial' } }
    ]
  },
  numbering: {
    config: [
      { reference: 'bullets',
        levels: [
          { level: 0, format: LevelFormat.BULLET, text: '\u2022', alignment: AlignmentType.LEFT,
            style: { paragraph: { indent: { left: 720, hanging: 360 } } } },
          { level: 1, format: LevelFormat.BULLET, text: '\u25E6', alignment: AlignmentType.LEFT,
            style: { paragraph: { indent: { left: 1440, hanging: 360 } } } }
        ]},
      { reference: 'numbers',
        levels: [
          { level: 0, format: LevelFormat.DECIMAL, text: '%1.', alignment: AlignmentType.LEFT,
            style: { paragraph: { indent: { left: 720, hanging: 360 } } } }
        ]}
    ]
  },
  sections: [{
    properties: {
      page: {
        size: { width: 11906, height: 16838 }, // A4
        margin: { top: 1440, right: 1440, bottom: 1440, left: 1440 }
      }
    },
    headers: {
      default: new Header({ children: [new Paragraph({ alignment: AlignmentType.RIGHT,
        children: [new TextRun({ text: 'TDC — Agentic AI com n8n  |  Triagem Inteligente de Tickets', font: 'Arial', size: 18, color: GRAY })]
      })]})
    },
    footers: {
      default: new Footer({ children: [new Paragraph({
        alignment: AlignmentType.CENTER,
        children: [
          new TextRun({ text: 'Pagina ', font: 'Arial', size: 18, color: GRAY }),
          new TextRun({ children: [PageNumber.CURRENT], font: 'Arial', size: 18, color: GRAY }),
          new TextRun({ text: ' de ', font: 'Arial', size: 18, color: GRAY }),
          new TextRun({ children: [PageNumber.TOTAL_PAGES], font: 'Arial', size: 18, color: GRAY })
        ]
      })]})
    },
    children
  }]
});

Packer.toBuffer(doc).then(buf => {
  fs.mkdirSync(path.dirname(OUT), { recursive: true });
  fs.writeFileSync(OUT, buf);
  console.log('OK ->', OUT, buf.length, 'bytes');
});
