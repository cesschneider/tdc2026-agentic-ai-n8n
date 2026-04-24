// Gera o deck .pptx da aula.
// Execute em /sessions/elegant-busy-gauss/mnt/outputs/pptx-build (onde pptxgenjs esta instalado):
//   node /sessions/elegant-busy-gauss/mnt/TDC\ Agentic\ AI\ with\ n8n/scripts/build-pptx.js
const pptxgen = require('pptxgenjs');
const path = require('path');

const OUT = process.argv[2] || '/sessions/elegant-busy-gauss/mnt/TDC Agentic AI with n8n/docs/Aula-TDC-Triagem-Tickets.pptx';

const NAVY  = '21295C';
const DEEP  = '065A82';
const TEAL  = '1C7293';
const GOLD  = 'FFC857';
const CREAM = 'F8F4E9';
const INK   = '0E1726';
const MUTED = '6B7280';
const WHITE = 'FFFFFF';

const HF = 'Calibri';
const BF = 'Calibri';

const pres = new pptxgen();
pres.layout = 'LAYOUT_WIDE';   // 13.3 x 7.5
pres.author = 'Cesar — TDC Agentic AI com n8n';
pres.title  = 'Triagem Inteligente de Tickets — Padrao ReAct com n8n';

const W = 13.3, H = 7.5;

// ---------- helpers ----------
function darkBg(slide) {
  slide.background = { color: NAVY };
}
function lightBg(slide) {
  slide.background = { color: CREAM };
}

function footer(slide, n, total, dark = false) {
  const color = dark ? 'B6BEDC' : MUTED;
  slide.addText('TDC — Agentic AI com n8n  |  Triagem Inteligente de Tickets', {
    x: 0.5, y: H - 0.4, w: 9, h: 0.3, fontFace: BF, fontSize: 10, color, margin: 0
  });
  slide.addText(`${n} / ${total}`, {
    x: W - 1.5, y: H - 0.4, w: 1, h: 0.3, fontFace: BF, fontSize: 10, color, align: 'right', margin: 0
  });
}

function topAccent(slide) {
  slide.addShape(pres.shapes.RECTANGLE, { x: 0, y: 0, w: W, h: 0.18, fill: { color: TEAL }, line: { color: TEAL } });
}

function chip(slide, x, y, label, color = TEAL) {
  slide.addShape(pres.shapes.ROUNDED_RECTANGLE, {
    x, y, w: 1.4, h: 0.4, fill: { color }, line: { color }, rectRadius: 0.2
  });
  slide.addText(label, {
    x, y, w: 1.4, h: 0.4, fontFace: BF, fontSize: 11, bold: true, color: WHITE,
    align: 'center', valign: 'middle', margin: 0
  });
}

function title(slide, text) {
  slide.addText(text, {
    x: 0.6, y: 0.5, w: W - 1.2, h: 0.8, fontFace: HF, fontSize: 30, bold: true, color: NAVY, margin: 0
  });
  slide.addShape(pres.shapes.RECTANGLE, {
    x: 0.6, y: 1.3, w: 0.8, h: 0.06, fill: { color: GOLD }, line: { color: GOLD }
  });
}

// ============================================================
// SLIDE 1 — Cover
// ============================================================
let s = pres.addSlide(); darkBg(s);
s.addShape(pres.shapes.RECTANGLE, { x: 0, y: 0, w: W, h: 0.4, fill: { color: TEAL }, line: { color: TEAL } });
s.addShape(pres.shapes.RECTANGLE, { x: 0, y: H - 0.4, w: W, h: 0.4, fill: { color: TEAL }, line: { color: TEAL } });

s.addText('TDC  —  AGENTIC AI COM N8N', {
  x: 0.7, y: 1.2, w: W - 1.4, h: 0.5, fontFace: HF, fontSize: 16, bold: true, color: GOLD, charSpacing: 4, margin: 0
});
s.addText('Triagem Inteligente de Tickets', {
  x: 0.7, y: 1.9, w: W - 1.4, h: 1.4, fontFace: HF, fontSize: 60, bold: true, color: WHITE, margin: 0
});
s.addText('Padrao ReAct multi-agente em 1 hora', {
  x: 0.7, y: 3.4, w: W - 1.4, h: 0.7, fontFace: HF, fontSize: 28, italic: true, color: 'B6BEDC', margin: 0
});

s.addShape(pres.shapes.RECTANGLE, { x: 0.7, y: 4.6, w: 0.06, h: 1.6, fill: { color: GOLD }, line: { color: GOLD } });
s.addText([
  { text: 'n8n 1.70+ ', options: { bold: true, color: WHITE, breakLine: true } },
  { text: 'Claude Sonnet 4.6 + Haiku 4.5', options: { color: 'B6BEDC', breakLine: true } },
  { text: 'Simple Vector Store (RAG)', options: { color: 'B6BEDC', breakLine: true } },
  { text: 'Mock Jira / ServiceNow', options: { color: 'B6BEDC' } }
], { x: 1.0, y: 4.6, w: 6, h: 1.6, fontFace: BF, fontSize: 16, margin: 0 });

s.addText('Cesar  •  AI Solutions Architect  •  Aula hands-on para profissionais tecnicos', {
  x: 0.7, y: 6.6, w: W - 1.4, h: 0.4, fontFace: BF, fontSize: 14, color: 'B6BEDC', margin: 0
});

// ============================================================
// SLIDE 2 — Agenda
// ============================================================
s = pres.addSlide(); lightBg(s); topAccent(s);
title(s, 'Agenda — 1 hora de aula');

const agenda = [
  ['1', '5 min', 'Introducao e o problema'],
  ['2', '5 min', 'Padrao ReAct e arquitetura'],
  ['3', '5 min', 'Setup do ambiente n8n + credenciais'],
  ['4', '15 min', 'Hands-on: Webhook + Supervisor ReAct'],
  ['5', '15 min', 'Hands-on: Agentes especialistas'],
  ['6', '5 min', 'Hands-on: KB Vector Store + Executor'],
  ['7', '5 min', 'Demo end-to-end e trace ReAct'],
  ['8', '5 min', 'Variantes, exercicios e Q&A']
];
const cols = 2, rowH = 0.7, rowsPerCol = 4;
agenda.forEach((row, i) => {
  const col = Math.floor(i / rowsPerCol);
  const r = i % rowsPerCol;
  const x = 0.7 + col * (W / 2 - 0.5);
  const y = 1.8 + r * 1.1;
  s.addShape(pres.shapes.OVAL, { x, y, w: 0.7, h: 0.7, fill: { color: TEAL }, line: { color: TEAL } });
  s.addText(row[0], { x, y, w: 0.7, h: 0.7, fontFace: HF, fontSize: 24, bold: true, color: WHITE, align: 'center', valign: 'middle', margin: 0 });
  s.addText(row[1], { x: x + 0.85, y, w: 1.2, h: 0.35, fontFace: BF, fontSize: 13, bold: true, color: GOLD, margin: 0 });
  s.addText(row[2], { x: x + 0.85, y: y + 0.32, w: 5, h: 0.4, fontFace: BF, fontSize: 16, color: INK, margin: 0 });
});
footer(s, 2, 14);

// ============================================================
// SLIDE 3 — O problema
// ============================================================
s = pres.addSlide(); lightBg(s); topAccent(s);
title(s, 'O problema: triagem manual nao escala');

s.addText('"Pessoal, desde ontem nao consigo conectar na VPN. Tenho reuniao com cliente externo as 10h, alguem pode ajudar?"', {
  x: 0.7, y: 1.9, w: 7.5, h: 1.6, fontFace: HF, fontSize: 20, italic: true, color: INK, margin: 0
});
s.addText('— Marina, Comercial', {
  x: 0.7, y: 3.4, w: 7.5, h: 0.4, fontFace: BF, fontSize: 14, color: MUTED, margin: 0
});

s.addText('Sem categoria, sem prioridade, sem contexto.', {
  x: 0.7, y: 4.0, w: 7.5, h: 0.5, fontFace: HF, fontSize: 18, bold: true, color: DEEP, margin: 0
});
s.addText([
  { text: 'Tempo do analista para classificar', options: { bullet: { code: '25CF' } } },
  { text: 'Tempo para encontrar artigo da KB', options: { bullet: { code: '25CF' } } },
  { text: 'Tempo para abrir o ticket no sistema', options: { bullet: { code: '25CF' } } },
  { text: 'Tempo para redigir resposta inicial', options: { bullet: { code: '25CF' } } }
], { x: 0.7, y: 4.7, w: 7.5, h: 2, fontFace: BF, fontSize: 15, color: INK, paraSpaceAfter: 4, margin: 0 });

// big stat right side
s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: 9.0, y: 1.9, w: 3.6, h: 4.8, fill: { color: NAVY }, line: { color: NAVY }, rectRadius: 0.15 });
s.addText('30-50%', { x: 9.0, y: 2.4, w: 3.6, h: 1.3, fontFace: HF, fontSize: 64, bold: true, color: GOLD, align: 'center', margin: 0 });
s.addText('do tempo do service desk', { x: 9.0, y: 3.7, w: 3.6, h: 0.5, fontFace: BF, fontSize: 16, color: WHITE, align: 'center', margin: 0 });
s.addText('eh gasto apenas em triagem manual', { x: 9.0, y: 4.2, w: 3.6, h: 0.5, fontFace: BF, fontSize: 14, color: 'B6BEDC', align: 'center', margin: 0 });
s.addShape(pres.shapes.LINE, { x: 9.6, y: 5.0, w: 2.4, h: 0, line: { color: GOLD, width: 1 } });
s.addText('Trabalho repetitivo, baixa cognicao, alto custo de oportunidade.', { x: 9.0, y: 5.2, w: 3.6, h: 1.2, fontFace: BF, fontSize: 13, italic: true, color: 'B6BEDC', align: 'center', margin: 0 });

footer(s, 3, 14);

// ============================================================
// SLIDE 4 — ReAct
// ============================================================
s = pres.addSlide(); lightBg(s); topAccent(s);
title(s, 'O padrao ReAct — Reason + Act + Observe');

s.addText('Yao et al., 2023 — combina raciocinio textual com acoes externas.', {
  x: 0.7, y: 1.5, w: W - 1.4, h: 0.4, fontFace: BF, fontSize: 14, color: MUTED, margin: 0
});

// loop diagram - 3 nodes + arrows
const cy = 4.2;
const nx = [1.5, 5.5, 9.5];
const labels = [
  { title: 'REASON', sub: 'Thought: qual o\nproximo passo?', color: '#F96167', hex: 'F96167' },
  { title: 'ACT', sub: 'Escolher tool e\nparametros', color: '#1C7293', hex: '1C7293' },
  { title: 'OBSERVE', sub: 'Receber resultado\nda tool', color: '#FFC857', hex: 'FFC857' }
];
labels.forEach((l, i) => {
  s.addShape(pres.shapes.OVAL, { x: nx[i] - 0.05, y: cy + 0.05, w: 2.5, h: 2.2, fill: { color: '0A1330', transparency: 60 }, line: { color: '0A1330', transparency: 60 } });
  s.addShape(pres.shapes.OVAL, { x: nx[i], y: cy, w: 2.5, h: 2.2, fill: { color: l.hex }, line: { color: l.hex } });
  const isLight = l.hex === 'FFC857';
  s.addText(l.title, { x: nx[i], y: cy + 0.4, w: 2.5, h: 0.6, fontFace: HF, fontSize: 22, bold: true, color: isLight ? INK : WHITE, align: 'center', margin: 0 });
  s.addText(l.sub.replace('\n', ' '), { x: nx[i] + 0.1, y: cy + 1.0, w: 2.3, h: 1.0, fontFace: BF, fontSize: 13, color: isLight ? INK : WHITE, align: 'center', margin: 0 });
});

// arrows
s.addShape(pres.shapes.RIGHT_ARROW, { x: 4.05, y: 5.0, w: 1.4, h: 0.5, fill: { color: NAVY }, line: { color: NAVY } });
s.addShape(pres.shapes.RIGHT_ARROW, { x: 8.05, y: 5.0, w: 1.4, h: 0.5, fill: { color: NAVY }, line: { color: NAVY } });
// loop back
s.addShape(pres.shapes.LEFT_ARROW, { x: 3.0, y: 6.6, w: 7.5, h: 0.4, fill: { color: 'C5D8E0' }, line: { color: 'C5D8E0' } });
s.addText('Repete ate ter informacao suficiente -> Final Answer (JSON)', {
  x: 3.0, y: 6.6, w: 7.5, h: 0.4, fontFace: BF, fontSize: 12, italic: true, color: NAVY, align: 'center', valign: 'middle', margin: 0
});

footer(s, 4, 14);

// ============================================================
// SLIDE 5 — Multi-agente
// ============================================================
s = pres.addSlide(); lightBg(s); topAccent(s);
title(s, 'Por que multi-agente especialista?');

// left card - single
s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: 0.7, y: 1.7, w: 5.7, h: 5.0, fill: { color: WHITE }, line: { color: 'D1D5DB', width: 1 }, rectRadius: 0.15 });
s.addText('Mono-agente "tudo em um"', { x: 1.0, y: 1.95, w: 5.0, h: 0.5, fontFace: HF, fontSize: 18, bold: true, color: NAVY, margin: 0 });
s.addShape(pres.shapes.LINE, { x: 1.0, y: 2.5, w: 0.6, h: 0, line: { color: '#F96167', width: 2 } });
s.addText([
  { text: 'Prompt gigantesco', options: { bullet: { code: '2716' } } },
  { text: 'Mais alucinacao', options: { bullet: { code: '2716' } } },
  { text: 'Saida nao estruturada', options: { bullet: { code: '2716' } } },
  { text: 'Dificil de testar isoladamente', options: { bullet: { code: '2716' } } },
  { text: 'Trocar 1 funcao quebra tudo', options: { bullet: { code: '2716' } } }
], { x: 1.0, y: 2.7, w: 5.0, h: 4.0, fontFace: BF, fontSize: 15, color: INK, paraSpaceAfter: 4, margin: 0 });

// right card - multi (highlighted)
s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: 6.9, y: 1.7, w: 5.7, h: 5.0, fill: { color: NAVY }, line: { color: NAVY }, rectRadius: 0.15 });
s.addShape(pres.shapes.RECTANGLE, { x: 6.9, y: 1.7, w: 0.12, h: 5.0, fill: { color: GOLD }, line: { color: GOLD } });
s.addText('Multi-agente especialista', { x: 7.2, y: 1.95, w: 5.2, h: 0.5, fontFace: HF, fontSize: 18, bold: true, color: WHITE, margin: 0 });
s.addShape(pres.shapes.LINE, { x: 7.2, y: 2.5, w: 0.6, h: 0, line: { color: GOLD, width: 2 } });
s.addText([
  { text: 'Prompts curtos e focados', options: { bullet: { code: '2714' } } },
  { text: 'Modelos especificos por papel (Haiku x Sonnet)', options: { bullet: { code: '2714' } } },
  { text: 'Saida JSON Schema validavel', options: { bullet: { code: '2714' } } },
  { text: 'Testavel em isolamento', options: { bullet: { code: '2714' } } },
  { text: 'Arquitetura desacoplada', options: { bullet: { code: '2714' } } }
], { x: 7.2, y: 2.7, w: 5.2, h: 4.0, fontFace: BF, fontSize: 15, color: WHITE, paraSpaceAfter: 4, margin: 0 });

footer(s, 5, 14);

// ============================================================
// SLIDE 6 — Arquitetura
// ============================================================
s = pres.addSlide(); lightBg(s); topAccent(s);
title(s, 'Arquitetura — Supervisor ReAct + 5 especialistas');

// webhook -> normalizar -> supervisor (left column)
s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: 0.5, y: 2.5, w: 1.7, h: 0.7, fill: { color: TEAL }, line: { color: TEAL }, rectRadius: 0.1 });
s.addText('Webhook', { x: 0.5, y: 2.5, w: 1.7, h: 0.7, fontFace: BF, fontSize: 13, bold: true, color: WHITE, align: 'center', valign: 'middle', margin: 0 });
s.addShape(pres.shapes.RIGHT_ARROW, { x: 2.25, y: 2.7, w: 0.4, h: 0.3, fill: { color: NAVY }, line: { color: NAVY } });

s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: 2.7, y: 2.5, w: 1.7, h: 0.7, fill: { color: TEAL }, line: { color: TEAL }, rectRadius: 0.1 });
s.addText('Normalizar', { x: 2.7, y: 2.5, w: 1.7, h: 0.7, fontFace: BF, fontSize: 13, bold: true, color: WHITE, align: 'center', valign: 'middle', margin: 0 });
s.addShape(pres.shapes.RIGHT_ARROW, { x: 4.45, y: 2.7, w: 0.4, h: 0.3, fill: { color: NAVY }, line: { color: NAVY } });

// supervisor (center)
s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: 4.9, y: 2.0, w: 3.0, h: 1.7, fill: { color: NAVY }, line: { color: NAVY }, rectRadius: 0.15 });
s.addText('Supervisor ReAct', { x: 4.9, y: 2.2, w: 3.0, h: 0.5, fontFace: HF, fontSize: 15, bold: true, color: WHITE, align: 'center', margin: 0 });
s.addText('Claude Sonnet 4.6', { x: 4.9, y: 2.65, w: 3.0, h: 0.4, fontFace: BF, fontSize: 12, color: GOLD, align: 'center', margin: 0 });
s.addText('Loop Thought-Act-Observe', { x: 4.9, y: 3.1, w: 3.0, h: 0.4, fontFace: BF, fontSize: 11, italic: true, color: 'B6BEDC', align: 'center', margin: 0 });

// 5 specialists below
const agents = [
  { name: 'Classificador', model: 'Haiku 4.5', color: TEAL },
  { name: 'Prioridade', model: 'Haiku 4.5', color: TEAL },
  { name: 'KB Vector', model: 'Vector Store', color: GOLD, dark: true },
  { name: 'Resposta', model: 'Sonnet 4.6', color: TEAL },
  { name: 'Executor', model: 'HTTP Mock', color: 'F96167' }
];
agents.forEach((a, i) => {
  const x = 0.5 + i * 2.55;
  s.addShape(pres.shapes.LINE, { x: 6.4, y: 3.7, w: x + 1 - 6.4, h: 4.6 - 3.7, line: { color: 'C5D8E0', width: 1, dashType: 'dash' } });
  s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y: 4.6, w: 2.3, h: 1.5, fill: { color: a.color }, line: { color: a.color }, rectRadius: 0.1 });
  s.addText(a.name, { x, y: 4.75, w: 2.3, h: 0.5, fontFace: HF, fontSize: 15, bold: true, color: a.dark ? INK : WHITE, align: 'center', margin: 0 });
  s.addText(a.model, { x, y: 5.25, w: 2.3, h: 0.4, fontFace: BF, fontSize: 11, color: a.dark ? INK : WHITE, align: 'center', margin: 0 });
  s.addText('agente especialista', { x, y: 5.65, w: 2.3, h: 0.4, fontFace: BF, fontSize: 9, italic: true, color: a.dark ? INK : 'E8F0F4', align: 'center', margin: 0 });
});

s.addText('Cada agente vive em um sub-workflow isolado e eh exposto ao Supervisor como Tool.', {
  x: 0.5, y: 6.4, w: W - 1.0, h: 0.4, fontFace: BF, fontSize: 12, italic: true, color: MUTED, align: 'center', margin: 0
});

footer(s, 6, 14);

// ============================================================
// SLIDE 7 — Stack
// ============================================================
s = pres.addSlide(); lightBg(s); topAccent(s);
title(s, 'Stack escolhida');

const stack = [
  { title: 'n8n 1.70+', sub: 'Orquestracao visual de workflows com nodes nativos LangChain + AI Agent.', color: TEAL },
  { title: 'Claude Sonnet 4.6', sub: 'Cerebro do Supervisor e do agente Resposta. Reasoning estrutural confiavel.', color: NAVY },
  { title: 'Claude Haiku 4.5', sub: 'Classificador e Prioridade. Barato, rapido, precisao alta para tarefa estruturada.', color: NAVY },
  { title: 'Simple Vector Store', sub: 'RAG nativo no n8n com embeddings OpenAI text-embedding-3-small.', color: GOLD, dark: true },
  { title: 'webhook.site (mock)', sub: 'Endpoint gratuito que simula Jira/ServiceNow para a aula.', color: 'F96167' },
  { title: 'Docker', sub: 'Tudo rodando local em um unico comando docker run.', color: TEAL }
];
stack.forEach((c, i) => {
  const col = i % 3, row = Math.floor(i / 3);
  const x = 0.6 + col * 4.1, y = 1.7 + row * 2.6;
  s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y, w: 3.9, h: 2.3, fill: { color: WHITE }, line: { color: 'D1D5DB', width: 1 }, rectRadius: 0.12 });
  s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y, w: 3.9, h: 0.4, fill: { color: c.color }, line: { color: c.color }, rectRadius: 0.12 });
  s.addText(c.title, { x: x + 0.2, y: y + 0.5, w: 3.5, h: 0.5, fontFace: HF, fontSize: 18, bold: true, color: NAVY, margin: 0 });
  s.addText(c.sub, { x: x + 0.2, y: y + 1.05, w: 3.5, h: 1.1, fontFace: BF, fontSize: 13, color: INK, margin: 0 });
});

footer(s, 7, 14);

// ============================================================
// SLIDE 8 — Hands-on Modulos 1-2
// ============================================================
s = pres.addSlide(); lightBg(s); topAccent(s);
title(s, 'Hands-on  •  Modulos 1-2  •  Webhook + Supervisor');

chip(s, 0.7, 1.6, '~ 15 min', NAVY);

// left: steps
s.addText('Passo a passo', { x: 0.7, y: 2.2, w: 5, h: 0.4, fontFace: HF, fontSize: 16, bold: true, color: NAVY, margin: 0 });
s.addText([
  { text: '1.  Crie um New Workflow no n8n', options: { breakLine: true } },
  { text: '2.  Adicione node Webhook (POST /ticket-triage)', options: { breakLine: true } },
  { text: '3.  Adicione Code node "Normalizar Entrada"', options: { breakLine: true } },
  { text: '4.  Adicione node AI Agent (prompt, max iterations 12)', options: { breakLine: true } },
  { text: '5.  Adicione Anthropic Chat Model (claude-sonnet-4-6, T=0.2)', options: { breakLine: true } },
  { text: '6.  Conecte Respond to Webhook ao final', options: {} }
], { x: 0.7, y: 2.6, w: 5.7, h: 4.2, fontFace: BF, fontSize: 14, color: INK, paraSpaceAfter: 6, margin: 0 });

// right: code box
s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: 6.6, y: 2.2, w: 6.2, h: 4.6, fill: { color: '0E1726' }, line: { color: '0E1726' }, rectRadius: 0.1 });
s.addText('System message do Supervisor', { x: 6.8, y: 2.3, w: 5.8, h: 0.4, fontFace: BF, fontSize: 12, color: GOLD, italic: true, margin: 0 });
s.addText([
  { text: 'Voce eh um Supervisor ReAct para triagem', options: { breakLine: true } },
  { text: 'de tickets internos.', options: { breakLine: true } },
  { text: 'Pense passo a passo. Use as tools registradas.', options: { breakLine: true } },
  { text: 'Nao invente valores - se faltar informacao,', options: { breakLine: true } },
  { text: 'chame a tool correspondente.', options: { breakLine: true } },
  { text: '', options: { breakLine: true } },
  { text: 'Ordem recomendada:', options: { color: '7DD3FC', breakLine: true } },
  { text: '1. classify_category', options: { breakLine: true } },
  { text: '2. estimate_priority', options: { breakLine: true } },
  { text: '3. search_knowledge_base', options: { breakLine: true } },
  { text: '4. draft_user_response', options: { breakLine: true } },
  { text: '5. create_ticket', options: { breakLine: true } },
  { text: '', options: { breakLine: true } },
  { text: 'Sempre devolva JSON valido sem markdown.', options: {} }
], { x: 6.8, y: 2.7, w: 5.8, h: 4.0, fontFace: 'Courier New', fontSize: 12, color: 'E5E7EB', margin: 0 });

footer(s, 8, 14);

// ============================================================
// SLIDE 9 — Hands-on Modulo 3
// ============================================================
s = pres.addSlide(); lightBg(s); topAccent(s);
title(s, 'Hands-on  •  Modulo 3  •  Agentes especialistas');

chip(s, 0.7, 1.6, '~ 15 min', NAVY);

const cards = [
  { title: 'Classificador', model: 'Haiku 4.5  •  T=0', body: 'Categoria + subcategoria + confidence (0-1).\nJSON Schema obrigatorio.' },
  { title: 'Prioridade', model: 'Haiku 4.5  •  T=0', body: 'Matriz Impacto x Urgencia.\nP1=4h, P2=8h, P3=1d, P4=3d.' },
  { title: 'Resposta', model: 'Sonnet 4.6  •  T=0.4', body: 'Rascunho empatico em PT-BR.\nMax 6 paragrafos curtos.' }
];
cards.forEach((c, i) => {
  const x = 0.7 + i * 4.15, y = 2.2;
  s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y, w: 3.9, h: 4.6, fill: { color: WHITE }, line: { color: 'D1D5DB', width: 1 }, rectRadius: 0.12 });
  s.addShape(pres.shapes.RECTANGLE, { x, y, w: 3.9, h: 0.6, fill: { color: NAVY }, line: { color: NAVY } });
  s.addText(c.title, { x: x + 0.2, y, w: 3.5, h: 0.6, fontFace: HF, fontSize: 18, bold: true, color: WHITE, valign: 'middle', margin: 0 });
  s.addText(c.model, { x: x + 0.2, y: y + 0.8, w: 3.5, h: 0.4, fontFace: BF, fontSize: 12, color: TEAL, bold: true, margin: 0 });
  s.addText(c.body, { x: x + 0.2, y: y + 1.3, w: 3.5, h: 1.5, fontFace: BF, fontSize: 13, color: INK, margin: 0 });
  s.addText('Conectado ao Supervisor como', { x: x + 0.2, y: y + 3.2, w: 3.5, h: 0.3, fontFace: BF, fontSize: 11, italic: true, color: MUTED, margin: 0 });
  s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: x + 0.2, y: y + 3.6, w: 3.5, h: 0.5, fill: { color: GOLD }, line: { color: GOLD }, rectRadius: 0.1 });
  s.addText('Tool: Workflow', { x: x + 0.2, y: y + 3.6, w: 3.5, h: 0.5, fontFace: BF, fontSize: 13, bold: true, color: INK, align: 'center', valign: 'middle', margin: 0 });
});

footer(s, 9, 14);

// ============================================================
// SLIDE 10 — Hands-on Modulos 4-5
// ============================================================
s = pres.addSlide(); lightBg(s); topAccent(s);
title(s, 'Hands-on  •  Modulos 4-5  •  KB Vector Store + Executor');

chip(s, 0.7, 1.6, '~ 5 min', NAVY);

// left: KB
s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: 0.7, y: 2.2, w: 5.9, h: 4.6, fill: { color: WHITE }, line: { color: 'D1D5DB', width: 1 }, rectRadius: 0.12 });
s.addShape(pres.shapes.RECTANGLE, { x: 0.7, y: 2.2, w: 5.9, h: 0.55, fill: { color: GOLD }, line: { color: GOLD } });
s.addText('Knowledge Base (RAG)', { x: 0.9, y: 2.2, w: 5.5, h: 0.55, fontFace: HF, fontSize: 17, bold: true, color: INK, valign: 'middle', margin: 0 });
s.addText([
  { text: 'Execute o workflow 05-kb-seeder uma unica vez', options: { bullet: { code: '25CF' } } },
  { text: 'Insere 8 docs sinteticos no Simple Vector Store', options: { bullet: { code: '25CF' } } },
  { text: 'Embeddings: text-embedding-3-small (OpenAI)', options: { bullet: { code: '25CF' } } },
  { text: 'No Supervisor: Tool Vector Store, topK=3', options: { bullet: { code: '25CF' } } },
  { text: 'Em prod: troque por Qdrant / Pinecone / pgvector', options: { bullet: { code: '25CF' } } }
], { x: 0.9, y: 2.95, w: 5.5, h: 3.6, fontFace: BF, fontSize: 13, color: INK, paraSpaceAfter: 4, margin: 0 });

// right: Executor
s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: 6.8, y: 2.2, w: 5.9, h: 4.6, fill: { color: WHITE }, line: { color: 'D1D5DB', width: 1 }, rectRadius: 0.12 });
s.addShape(pres.shapes.RECTANGLE, { x: 6.8, y: 2.2, w: 5.9, h: 0.55, fill: { color: 'F96167' }, line: { color: 'F96167' } });
s.addText('Executor (HTTP Tool -> Mock)', { x: 7.0, y: 2.2, w: 5.5, h: 0.55, fontFace: HF, fontSize: 17, bold: true, color: WHITE, valign: 'middle', margin: 0 });
s.addText([
  { text: 'Tool: HTTP Request com nome create_ticket', options: { bullet: { code: '25CF' } } },
  { text: 'URL: $env.MOCK_TICKET_WEBHOOK_URL', options: { bullet: { code: '25CF' } } },
  { text: 'Cada campo do body usa $fromAI() para o modelo', options: { bullet: { code: '25CF' } } },
  { text: 'Em prod: trocar URL por Jira REST ou ServiceNow', options: { bullet: { code: '25CF' } } },
  { text: 'Demais nodes do workflow nao mudam', options: { bullet: { code: '25CF' } } }
], { x: 7.0, y: 2.95, w: 5.5, h: 3.6, fontFace: BF, fontSize: 13, color: INK, paraSpaceAfter: 4, margin: 0 });

footer(s, 10, 14);

// ============================================================
// SLIDE 11 — Demo
// ============================================================
s = pres.addSlide(); lightBg(s); topAccent(s);
title(s, 'Demo end-to-end  •  Caso "VPN Login Failed"');

s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: 0.7, y: 1.5, w: 5.8, h: 5.4, fill: { color: '0E1726' }, line: { color: '0E1726' }, rectRadius: 0.1 });
s.addText('Request', { x: 0.9, y: 1.6, w: 5.4, h: 0.4, fontFace: BF, fontSize: 12, color: GOLD, italic: true, margin: 0 });
s.addText([
  { text: 'POST /webhook/ticket-triage', options: { color: '7DD3FC', breakLine: true } },
  { text: '{', options: { breakLine: true } },
  { text: '  "author": "Marina Souza",', options: { breakLine: true } },
  { text: '  "email":  "marina@empresa.com",', options: { breakLine: true } },
  { text: '  "subject":"Nao consigo conectar VPN",', options: { breakLine: true } },
  { text: '  "body":   "Login Failed no AnyConnect,', options: { breakLine: true } },
  { text: '             reuniao com cliente as 10h"', options: { breakLine: true } },
  { text: '}', options: {} }
], { x: 0.9, y: 2.0, w: 5.4, h: 4.7, fontFace: 'Courier New', fontSize: 12, color: 'E5E7EB', margin: 0 });

s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: 6.7, y: 1.5, w: 6.0, h: 5.4, fill: { color: '0E1726' }, line: { color: '0E1726' }, rectRadius: 0.1 });
s.addText('Response (Final Answer JSON)', { x: 6.9, y: 1.6, w: 5.6, h: 0.4, fontFace: BF, fontSize: 12, color: GOLD, italic: true, margin: 0 });
s.addText([
  { text: '{', options: { breakLine: true } },
  { text: '  "ticketId": "TCK-1042",', options: { breakLine: true } },
  { text: '  "category": "Acesso",', options: { breakLine: true } },
  { text: '  "subcategory": "VPN",', options: { breakLine: true } },
  { text: '  "priority": "P2",', options: { color: '#FCA5A5', breakLine: true } },
  { text: '  "impact": "M", "urgency": "H",', options: { breakLine: true } },
  { text: '  "assigneeQueue": "L2-Conectividade",', options: { breakLine: true } },
  { text: '  "knowledgeBaseRefs": [', options: { breakLine: true } },
  { text: '     "Conexao VPN Cisco AnyConnect"', options: { breakLine: true } },
  { text: '  ],', options: { breakLine: true } },
  { text: '  "userResponseDraft": "Ola Marina,...",', options: { breakLine: true } },
  { text: '  "reasoningTrace": "VPN + cliente -> P2"', options: { color: '7DD3FC', breakLine: true } },
  { text: '}', options: {} }
], { x: 6.9, y: 2.0, w: 5.6, h: 4.7, fontFace: 'Courier New', fontSize: 12, color: 'E5E7EB', margin: 0 });

footer(s, 11, 14);

// ============================================================
// SLIDE 12 — Trace ReAct
// ============================================================
s = pres.addSlide(); lightBg(s); topAccent(s);
title(s, 'Inspecionando o trace ReAct no n8n');

const trace = [
  ['Thought', 'Preciso classificar o chamado primeiro.'],
  ['Action', 'classify_category(subject, body)'],
  ['Observation', '{ category: "Acesso", subcategory: "VPN", confidence: 0.94 }'],
  ['Thought', 'Agora prioridade: cliente externo aguarda -> urgencia alta.'],
  ['Action', 'estimate_priority(category, subject, body)'],
  ['Observation', '{ priority: "P2", impact: "M", urgency: "H" }'],
  ['Thought', 'Buscar contexto na KB.'],
  ['Action', 'search_knowledge_base("VPN Cisco AnyConnect Login Failed")'],
  ['Observation', '2 artigos relevantes (vpn.md, mfa-troubleshoot.md)'],
  ['Final Answer', 'JSON estruturado completo']
];
trace.forEach((row, i) => {
  const y = 1.7 + i * 0.5;
  const tagColor = row[0] === 'Thought' ? 'F96167' : row[0] === 'Action' ? TEAL : row[0] === 'Observation' ? GOLD : '02C39A';
  const isLight = row[0] === 'Observation';
  s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: 0.7, y, w: 1.8, h: 0.4, fill: { color: tagColor }, line: { color: tagColor }, rectRadius: 0.08 });
  s.addText(row[0], { x: 0.7, y, w: 1.8, h: 0.4, fontFace: BF, fontSize: 12, bold: true, color: isLight ? INK : WHITE, align: 'center', valign: 'middle', margin: 0 });
  s.addText(row[1], { x: 2.7, y, w: 9.9, h: 0.4, fontFace: 'Courier New', fontSize: 12, color: INK, valign: 'middle', margin: 0 });
});

footer(s, 12, 14);

// ============================================================
// SLIDE 13 — Casos analogos
// ============================================================
s = pres.addSlide(); lightBg(s); topAccent(s);
title(s, 'O mesmo padrao em outros casos de uso');

const useCases = [
  { name: 'Onboarding', agents: 'Coletor / Verificador / Provisionador IT / Email / Tracker' },
  { name: 'Resposta a RFP', agents: 'Parser edital / Requisitos / KB / Estimador / Redator' },
  { name: 'Reembolso', agents: 'OCR / Policy / Fraud / Approver / Executor' },
  { name: 'Triagem candidatos', agents: 'CV parser / Skill matcher / Cultural fit / Agendador / Feedback' },
  { name: 'Monitoramento SLA', agents: 'Coletor / Detector / Correlacionador / Notifier / War-room' },
  { name: 'Compliance contratos', agents: 'Parser / Clausula / Risco / Sugestao / Encaminhador' }
];
useCases.forEach((u, i) => {
  const col = i % 2, row = Math.floor(i / 2);
  const x = 0.7 + col * 6.2, y = 1.7 + row * 1.7;
  s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y, w: 5.9, h: 1.5, fill: { color: WHITE }, line: { color: 'D1D5DB', width: 1 }, rectRadius: 0.1 });
  s.addShape(pres.shapes.RECTANGLE, { x, y, w: 0.15, h: 1.5, fill: { color: TEAL }, line: { color: TEAL } });
  s.addText(u.name, { x: x + 0.35, y: y + 0.2, w: 5.4, h: 0.5, fontFace: HF, fontSize: 16, bold: true, color: NAVY, margin: 0 });
  s.addText(u.agents, { x: x + 0.35, y: y + 0.75, w: 5.4, h: 0.7, fontFace: BF, fontSize: 12, italic: true, color: INK, margin: 0 });
});

footer(s, 13, 14);

// ============================================================
// SLIDE 14 — Recursos & Q&A
// ============================================================
s = pres.addSlide(); darkBg(s);
s.addShape(pres.shapes.RECTANGLE, { x: 0, y: 0, w: W, h: 0.4, fill: { color: TEAL }, line: { color: TEAL } });

s.addText('Obrigado!', { x: 0.7, y: 0.9, w: W - 1.4, h: 1.2, fontFace: HF, fontSize: 60, bold: true, color: WHITE, margin: 0 });
s.addText('Perguntas, criticas, alternativas, ideias?', { x: 0.7, y: 2.2, w: W - 1.4, h: 0.6, fontFace: HF, fontSize: 22, italic: true, color: GOLD, margin: 0 });

s.addText('Recursos para aprofundar', { x: 0.7, y: 3.2, w: 6.5, h: 0.4, fontFace: HF, fontSize: 16, bold: true, color: GOLD, margin: 0 });
s.addText([
  { text: 'docs.n8n.io/integrations/builtin/cluster-nodes/', options: { bullet: { code: '25B6' } } },
  { text: 'anthropic.com/engineering/building-effective-agents', options: { bullet: { code: '25B6' } } },
  { text: 'arxiv.org/abs/2210.03629  (paper ReAct)', options: { bullet: { code: '25B6' } } },
  { text: 'github.com/n8n-io/self-hosted-ai-starter-kit', options: { bullet: { code: '25B6' } } },
  { text: 'github.com/anthropics/anthropic-cookbook', options: { bullet: { code: '25B6' } } }
], { x: 0.7, y: 3.6, w: 7, h: 3.2, fontFace: BF, fontSize: 14, color: 'E5E7EB', paraSpaceAfter: 4, margin: 0 });

s.addText('Codigo do exemplo', { x: 8.0, y: 3.2, w: 5.0, h: 0.4, fontFace: HF, fontSize: 16, bold: true, color: GOLD, margin: 0 });
s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: 8.0, y: 3.65, w: 4.7, h: 2.5, fill: { color: '0E1726' }, line: { color: '0E1726' }, rectRadius: 0.1 });
s.addText([
  { text: 'TDC-Agentic-AI-with-n8n/', options: { color: '7DD3FC', breakLine: true } },
  { text: '  README.md', options: { breakLine: true } },
  { text: '  docs/', options: { breakLine: true } },
  { text: '    Aula-TDC-...docx', options: { breakLine: true } },
  { text: '    Aula-TDC-...pptx', options: { breakLine: true } },
  { text: '  n8n/  (5 workflows JSON)', options: { breakLine: true } },
  { text: '  samples/  (curl + payload)', options: {} }
], { x: 8.2, y: 3.75, w: 4.3, h: 2.3, fontFace: 'Courier New', fontSize: 12, color: 'E5E7EB', margin: 0 });

s.addText('TDC — Agentic AI com n8n  •  cesar@eworks.com.br', {
  x: 0.7, y: H - 0.5, w: W - 1.4, h: 0.3, fontFace: BF, fontSize: 11, color: 'B6BEDC', margin: 0
});

pres.writeFile({ fileName: OUT }).then(p => console.log('OK ->', p));
