# Triagem Inteligente de Tickets — ReAct Agentic AI com n8n

> Aula de 1h (TDC) — cenário de IA Agêntica multi-agente orquestrada pelo padrão **ReAct** (Reason + Act + Observe) usando **n8n**, **Claude Sonnet/Haiku 4.x** e um vector store nativo do n8n.

Este repositório é um kit didático completo: 10 workflows importáveis, snippets de código comentados, documento passo-a-passo e slides.

---

## Visão geral

Funcionários abrem chamados em linguagem natural. O sistema agêntico:

1. Lê o chamado.
2. Classifica categoria/subcategoria.
3. Estima prioridade (impacto × urgência).
4. Busca contexto na base de conhecimento (RAG com firewall opcional).
5. Redige uma resposta inicial empática em PT-BR.
6. Cria o ticket estruturado no destino (mock de Jira/ServiceNow).

Tudo isso é coordenado por um **Supervisor ReAct** que decide dinamicamente qual agente especialista chamar a cada passo.

---

## Arquitetura

```mermaid
flowchart LR
    User([Funcionário]) -->|POST ticket cru| WH[Webhook n8n]
    WH --> NRM[Normalizar Entrada]
    NRM --> SUP{{Supervisor ReAct Agent\nClaude Sonnet 4.6}}

    SUP -. tool .-> CLS[Agente Classificador\nClaude Haiku 4.5]
    SUP -. tool .-> PRI[Agente Prioridade\nClaude Haiku 4.5]
    SUP -. tool .-> KB[RAG Firewall\n10-rag-firewall]
    SUP -. tool .-> RSP[Agente Resposta\nClaude Sonnet 4.6]
    SUP -. tool .-> EXE[Mock Executor\nHTTP Request]

    KB --> VS[(Simple Vector Store)]
    VS --> EMB[Embeddings OpenAI]
    EXE --> MOCK[(Mock Jira/ServiceNow\n06-mock-ticketing)]

    SUP --> PARSE[Parse JSON Final]
    PARSE --> RESP[Responder Webhook]
    RESP -->|ticket estruturado| User
```

---

## Padrão ReAct

```mermaid
flowchart TD
    START([Goal recebido]) --> THINK[Reason\nThought: qual o próximo passo?]
    THINK --> DECIDE{Tem informação\nsuficiente?}
    DECIDE -- Não --> ACT[Act\nEscolher tool e parâmetros]
    ACT --> OBS[Observe\nReceber resultado da tool]
    OBS --> THINK
    DECIDE -- Sim --> FINAL([Final Answer\nJSON estruturado])
```

O Supervisor cicla `Thought → Action → Observation` até consolidar todos os campos do ticket e emitir a resposta final em JSON.

---

## Sequência real (caso VPN)

```mermaid
sequenceDiagram
    autonumber
    participant U as Usuário
    participant W as Webhook
    participant S as Supervisor ReAct
    participant C as Classifier
    participant P as Priority
    participant K as RAG Firewall
    participant R as Response
    participant E as Executor (Mock)

    U->>W: POST /ticket-triage (assunto + corpo)
    W->>S: payload normalizado
    Note over S: Thought: preciso classificar
    S->>C: classify_category(subject, body)
    C-->>S: { category: Acesso, subcategory: VPN, confidence: 0.94 }
    Note over S: Thought: agora prioridade
    S->>P: estimate_priority(category, subject, body)
    P-->>S: { priority: P2, impact: M, urgency: H }
    Note over S: Thought: buscar contexto na KB
    S->>K: search_knowledge_base("VPN Cisco AnyConnect Login Failed")
    K-->>S: 2 docs (vpn.md, mfa-troubleshoot.md)
    Note over S: Thought: redigir resposta inicial
    S->>R: draft_user_response(...)
    R-->>S: { responseDraft: "..." }
    Note over S: Thought: criar ticket
    S->>E: create_ticket(payload completo)
    E-->>S: { ticketId: TCK-1042, url: ... }
    Note over S: Final Answer (JSON)
    S-->>W: ticket estruturado
    W-->>U: 200 OK + ticketId + resposta inicial
```

---

## Estrutura do repositório

```
.
├── README.md
├── CLAUDE.md                              # instruções técnicas para IA e desenvolvedores
├── .env.example                           # variáveis de ambiente necessárias
├── docs/
│   ├── Aula-TDC-Triagem-Tickets.docx      # roteiro passo a passo (1h, 9 módulos)
│   └── Aula-TDC-Triagem-Tickets.pptx      # slides de apoio
├── n8n/
│   ├── 01-supervisor-workflow.json        # Supervisor ReAct — entrada via Webhook
│   ├── 02-classifier-subworkflow.json     # Agente Classificador (sub-workflow)
│   ├── 03-priority-subworkflow.json       # Agente Prioridade (sub-workflow)
│   ├── 04-response-subworkflow.json       # Agente Resposta ao Usuário (sub-workflow)
│   ├── 05-kb-seeder-workflow.json         # Popula o Simple Vector Store
│   ├── 06-mock-ticketing-webhook.json     # Mock local de Jira/ServiceNow
│   ├── 07-supervisor-chat-workflow.json   # Supervisor via Chat + memória + progresso humanizado
│   ├── 08-supervisor-chat-eid-memory.json # Chat + memória por EID + perfil persistente (3 camadas)
│   ├── 09-seed-employees.json             # Popula 3 perfis fake para demo do 08
│   ├── 10-rag-firewall.json               # RAG Firewall com LLM-as-judge (sub-workflow)
│   └── snippets/                          # Código dos Code nodes em .js separados
│       ├── 07-resumir-andamento.js        # Humaniza trace ReAct + objeto audit
│       ├── 08-identify-employee.js        # Resolve EID, carrega perfil do Static Data
│       ├── 08-update-profile.js           # Append ticket, bump stats, refresh interactionSummary
│       └── 08-seed-employees.js           # Dados seed de Marina, Carlos e Ana
└── samples/
    ├── payload-exemplo.json               # Ticket VPN para testar o workflow 01
    ├── mock-ticket-payload.json           # Body que create_ticket envia ao mock 06
    ├── curl-test.sh                       # cURL para testar o webhook do Supervisor
    └── test-mock-ticketing.sh             # cURL para testar o mock 06 isolado
```

---

## Workflows — visão geral dos 10 fluxos

| # | Nome | Trigger | Modelo | Nós | Papel |
|---|------|---------|--------|-----|-------|
| 01 | Supervisor ReAct — Webhook | POST webhook | Sonnet 4.6 | 13 | Workflow principal (produção/integração) |
| 02 | Agente Classificador | executeWorkflow | Haiku 4.5 | 4 | Sub-agente: categoria + confiança |
| 03 | Agente Prioridade | executeWorkflow | Haiku 4.5 | 4 | Sub-agente: P1–P4, impacto × urgência |
| 04 | Agente Resposta | executeWorkflow | Sonnet 4.6 | 4 | Sub-agente: rascunho empático PT-BR |
| 05 | KB Seeder | Manual | — | 6 | Popula vector store (executar 1x) |
| 06 | Mock Ticketing | POST webhook | — | 3 | Simula Jira/ServiceNow localmente |
| 07 | Supervisor Chat + Memória | Chat Trigger | Sonnet 4.6 | 13 | Demo ao vivo — chat UI + trace humanizado |
| 08 | Supervisor Chat + EID | Chat Trigger | Sonnet 4.6 | 13 | Memória persistente por funcionário (3 camadas) |
| 09 | Seed Employees | Manual | — | 2 | Popula 3 perfis fake para demo do 08 |
| 10 | RAG Firewall | executeWorkflow | Haiku 4.5 | 7 | RAG estrito + LLM-as-judge (anti-hallucination) |

---

## Variante 1 — Webhook headless (workflow 01)

Forma "headless", pronta para integração com Slack, Teams, portal interno ou qualquer sistema que consiga fazer um POST. O agente retorna JSON estruturado pronto para ser inserido no Jira/ServiceNow.

**Exemplo de payload de entrada** (`samples/payload-exemplo.json`):
```json
{
  "author": "Marina Souza",
  "email": "marina.souza@empresa.com",
  "subject": "Não consigo conectar na VPN desde ontem",
  "body": "Desde ontem à tarde quando tento conectar no Cisco AnyConnect aparece 'Login Failed'...",
  "openedAt": "2026-04-23T08:42:00-03:00"
}
```

**Exemplo de resposta**:
```json
{
  "ticketId": "TCK-1042",
  "category": "Acesso",
  "subcategory": "VPN",
  "priority": "P2",
  "impact": "M",
  "urgency": "H",
  "assigneeQueue": "L2-Conectividade",
  "knowledgeBaseRefs": ["Conexão VPN Cisco AnyConnect"],
  "userResponseDraft": "Olá Marina, confirmamos o recebimento do seu chamado...",
  "reasoningTrace": "VPN + login failed + cliente externo -> P2; KB indica reinstalar certificado."
}
```

---

## Variante 2 — Chat humanizado com memória (workflow 07)

O mesmo Supervisor ReAct exposto via **Chat Trigger nativo do n8n**, com **Window Buffer** de 10 turnos e um node **Resumir Andamento** que transforma os `intermediateSteps` do agente em bullets humanizados.

```mermaid
flowchart LR
    F([Funcionário]) <-->|chat UI embutido| CHAT[Chat Trigger]
    CHAT --> SUP{{Supervisor ReAct\nSonnet 4.6}}
    MEM[(Memory Buffer\ncontextWindow=10)] -.-> SUP
    SUP -. tool .-> CLS[classify_category]
    SUP -. tool .-> PRI[estimate_priority]
    SUP -. tool .-> KB[search_knowledge_base]
    SUP -. tool .-> RSP[draft_user_response]
    SUP -. tool .-> EXE[create_ticket]
    EXE --> MOCK[Mock Local 06]
    SUP --> SUM[Resumir Andamento]
    SUM --> RESP[Responder no Chat]
    RESP -->|texto + bullets de progresso| F
```

Cada tool acionada vira uma linha no fim da resposta:

```
Oi Marina! Entendi a urgência — vou abrir seu chamado agora.

[... resposta empática ...]

---
**Andamento da triagem:**
1. [CAT] Classifiquei como **Acesso > VPN** (confiança 94%).
2. [PRI] Defini prioridade **P2** (impacto M x urgência H).
3. [KB ] Achei 1 artigo na base: `Conexão VPN Cisco AnyConnect`.
4. [MSG] Redigi um rascunho de resposta empática em PT-BR.
5. [NEW] Abri o ticket **TCK-1042** (Open). Acompanhe em http://mock-ticketing.local/tickets/TCK-1042.

_sessão 8a1b2c3d • 5 passo(s) ReAct_
```

### Debug: objeto `audit` no output

O node **Resumir Andamento** (`snippets/07-resumir-andamento.js`) injeta um campo `audit` invisível ao usuário, disponível na aba **Executions** do n8n. Para cada tool acionada:

| Campo | Conteúdo |
|---|---|
| `tool` | Nome da ferramenta chamada |
| `observationType` | Tipo bruto do retorno (`object`, `array`, `string`...) |
| `observationRawPreview` | Primeiros 400 chars do retorno cru |
| `observationParsed` | Objeto após `normalize()` |

Use quando o resumo mostrar `undefined` ou `(formato de saída não reconhecido)`: compare `observationRawPreview` com `observationParsed` para diagnosticar se o problema está no sub-workflow, no LLM não respeitando o schema, ou num envelope `{json:{...}}` não coberto.

**Como subir:**
1. Importe na ordem: `05` → `02` → `03` → `04` → `06` → `07`
2. Ative o `06` (toggle Production) — gera `http://localhost:5678/webhook/mock-ticketing`
3. No `07`, clique em **Open chat** no Chat Trigger
4. Teste: `Oi, sou a Marina. Não consigo conectar na VPN AnyConnect e tenho reunião com cliente às 10h`

---

## Variante 3 — Memória por EID com perfil persistente (workflow 08)

Evolução do 07 com memória em **três camadas** ancorada no `EID` (Employer ID):

| Camada | Onde mora | Escopo | TTL |
|---|---|---|---|
| **Curto prazo** | `Window Buffer` keyed by EID | Últimas 6 mensagens | Sessão (até reiniciar n8n) |
| **Médio prazo (perfil)** | `$getWorkflowStaticData('global').employees[EID]` | Histórico completo + preferências | Persistente no banco do n8n |
| **Longo prazo (semântico)** | `interactionSummary` no perfil | 3 frases descrevendo padrão de comportamento | Atualizado a cada interação |

```mermaid
flowchart LR
    F([Funcionário]) <-->|chat| CHAT[Chat Trigger]
    CHAT --> ID[Identify Employee\nregex EID + lookup sessionId]
    ID -->|needsEid?| SUP{{Supervisor ReAct\nSonnet 4.6}}

    subgraph MEM[Camadas de Memória]
      direction TB
      WB[(Window Buffer\nsessionKey=EID, 6 turnos)]
      SD[(Static Data\nemployees[EID].profile)]
      IS[(interactionSummary\nresumo semântico 3 frases)]
    end

    WB -.short.-> SUP
    SD -.profileContext.-> SUP
    IS -.long.-> SUP

    SUP --> RES[Resumir Andamento]
    RES --> UP[Update Profile\nappend ticket + bump stats]
    UP -.write.-> SD
    UP --> RESP[Responder no Chat]
    RESP --> F
```

### Esquema do perfil

```json
{
  "eid": "EID-1042",
  "name": "Marina Souza",
  "department": "Vendas",
  "location": "São Paulo - SP",
  "preferences": {
    "language": "pt-BR",
    "tone": "informal",
    "preferredChannel": "chat",
    "preferredCallbackTime": "manhã"
  },
  "ticketHistory": [
    {
      "ticketId": "TCK-1041",
      "category": "Acesso", "subcategory": "VPN",
      "priority": "P2", "status": "Resolved",
      "openedAt": "2026-04-15T09:12:00Z",
      "summary": "VPN AnyConnect login failed",
      "url": "https://mock-ticketing.local/tickets/TCK-1041"
    }
  ],
  "stats": {
    "totalTickets": 3, "openTickets": 0, "resolvedTickets": 3,
    "topCategories": { "Acesso": 2, "Email": 1 }
  },
  "interactionSummary": "Marina é do time de Vendas em SP, reincidente em VPN AnyConnect (2 ocorrências em 30 dias).",
  "firstSeenAt": "2026-03-12T14:00:00Z",
  "lastInteractionAt": "2026-04-15T09:12:00Z"
}
```

### Handshake EID em duas etapas

```mermaid
sequenceDiagram
    autonumber
    participant U as Usuário
    participant ID as Identify Employee
    participant A as Supervisor Agent
    participant SD as Static Data

    U->>ID: "Oi, preciso de ajuda" (sem EID)
    ID->>SD: lookup sessions[sessionId] → null
    ID-->>A: { needsEid:true, profileContext:"...peça o EID..." }
    A-->>U: "Olá! Para abrir seu chamado preciso do seu EID."

    U->>ID: "EID-1042: não consigo conectar VPN"
    ID->>ID: regex extrai EID-1042
    ID->>SD: sessions[sessionId] = "EID-1042"
    ID->>SD: load employees["EID-1042"] → perfil completo
    ID-->>A: { needsEid:false, profileContext:"=== PERFIL ... Marina ... 3 tickets ..." }
    A->>A: triagem ReAct usando perfil + KB
    A->>SD: Update Profile (novo ticket append)
    A-->>U: "Oi Marina! Vi que você já teve um problema parecido em 15/04..."
```

A próxima mensagem do mesmo funcionário (mesmo `sessionId`) dispensa o EID — `Identify Employee` resolve via cache `sessions[sessionId]`.

### Como subir e demonstrar

```bash
# 1. Importe na ordem: 05 → 02 → 03 → 04 → 06 → 08 → 09

# 2. Rode o workflow 09 (Test workflow) para popular os 3 perfis
#    Output esperado: { seeded: 3, employees: ["EID-1042","EID-1077","EID-1099"] }

# 3. Ative 06 e 08. Abra o chat do 08 (Open chat no Chat Trigger).
```

**Demo sugerida (3 cenários × ~30s cada):**

1. **Funcionária recorrente** — `EID-1042: não consigo conectar na VPN, tenho call em 1h`
   O agente chama pelo nome, cita o TCK-1041 anterior, propõe solução pelo histórico, abre TCK-XXXX como P2.

2. **Funcionário novo** — `EID-1077: meu Outlook não abre`
   Sem histórico, tom mais profissional (do perfil), triagem normal.

3. **Sem EID** — `meu computador não liga`
   Agente pede o EID e para — sem chamar nenhuma tool. Demonstra o guard `needsEid`.

---

## Variante 4 — RAG Firewall com LLM-as-judge (workflow 10)

Sub-workflow que substitui o `search_knowledge_base` simples por uma camada de segurança contra hallucination:

```mermaid
flowchart LR
    IN([query recebida]) --> VQ[Validate Query\nrejeita vazias / muito curtas]
    VQ --> QA[QA Chain\nstrict RAG retrieval]
    QA --> LLM[Claude Haiku 4.5\nLLM-as-judge]
    LLM --> GATE{resposta\nembasada na KB?}
    GATE -- Sim --> OUT([resposta + refs])
    GATE -- Não --> BLOCK([OUT_OF_SCOPE\nout_of_scope: true])
```

**Duas camadas de proteção:**
- **Validate Query** — rejeita queries vazias ou muito curtas (sintoma de hallucination do agente)
- **Parse + Strict Gate** — se o Haiku responder `OUT_OF_SCOPE`, devolve `{ out_of_scope: true }` para o Supervisor tratar com fallback

**Como integrar ao fluxo principal:** substitua o `Tool: search_knowledge_base` inline por uma tool que chama o workflow `10` via `executeWorkflow`. O Supervisor saberá que a busca foi inconclusiva quando receber `out_of_scope: true` no resultado da tool.

---

## Extensões futuras

### Refresh semântico do `interactionSummary` via Haiku

O campo `interactionSummary` do perfil (workflow 08) pode evoluir a cada interação. Para ativar, descomente o bloco no fim de `snippets/08-update-profile.js`. Custa ~$0.0001 Haiku/turno e adiciona ~300ms. Recomendado para produção, evite em demos ao vivo (timing variável).

### Memory Manager — sliding-window summarization

O n8n tem o node `memoryManager` com operações `Get`, `Insert` e `Delete`. Para comprimir histórico longo sem perder semântica:

```
Update Profile
  ├── (main) → Responder no Chat
  └── (side) → IF (memoryLength > 8)
                 → Memory Manager [Get all]
                 → Basic LLM Chain (Haiku: "resuma em 2 frases")
                 → Memory Manager [Delete first 4]
                 → Memory Manager [Insert summary at top]
```

---

## Pré-requisitos

| Item | Versão mínima | Observação |
|---|---|---|
| n8n | 1.70+ | nodes LangChain atualizados |
| Node.js | 20.x | apenas para self-host via npm |
| Docker | 24+ | recomendado para self-host |
| Conta Anthropic | API key | `claude-sonnet-4-6`, `claude-haiku-4-5-20251001` |
| Conta OpenAI | API key | apenas embeddings (`text-embedding-3-small`) |

---

## Setup rápido (Docker)

```bash
docker run -it --rm \
  --name n8n \
  -p 5678:5678 \
  -e N8N_SECURE_COOKIE=false \
  -e N8N_RUNNERS_ENABLED=true \
  -v n8n_data:/home/node/.n8n \
  n8nio/n8n:latest
```

Abra `http://localhost:5678`, crie o usuário local e configure as credenciais:
1. **Anthropic API** → suas chaves
2. **OpenAI API** → chave com permissão de embeddings

Variáveis de ambiente (veja `.env.example`):
```bash
MOCK_TICKET_WEBHOOK_URL=https://webhook.site/REPLACE_ME  # opcional se usar o 06 local
ANTHROPIC_API_KEY=sk-ant-REPLACE_ME
OPENAI_API_KEY=sk-REPLACE_ME
```

---

## Import e configuração dos workflows

```bash
# Ordem de importação obrigatória (dependências entre sub-workflows):
# Para variante 1:      05 → 02 → 03 → 04 → 06 → 01
# Para variante 2:      05 → 02 → 03 → 04 → 06 → 07
# Para variante 3:      05 → 02 → 03 → 04 → 06 → 08 → 09
# RAG Firewall (extra): importar 10 após o 05
```

Após importar:
1. Selecione a credencial Anthropic e OpenAI nos nodes correspondentes
2. Nos nodes `Tool: classify_category`, `Tool: estimate_priority` e `Tool: draft_user_response`, selecione os IDs dos sub-workflows importados
3. Execute o `05` uma vez (Manual Trigger) para popular o vector store
4. Ative o `06` (Production) para ter o mock local disponível

---

## Teste

```bash
N8N_WEBHOOK_URL=http://localhost:5678/webhook/ticket-triage \
  bash samples/curl-test.sh
```

Resposta esperada:
```json
{
  "ticketId": "TCK-1042",
  "category": "Acesso",
  "subcategory": "VPN",
  "priority": "P2",
  "impact": "M",
  "urgency": "H",
  "assigneeQueue": "L2-Conectividade",
  "knowledgeBaseRefs": ["Conexão VPN Cisco AnyConnect"],
  "userResponseDraft": "Olá Marina, confirmamos o recebimento...",
  "reasoningTrace": "VPN + login failed + cliente externo -> P2; KB indica reinstalar certificado."
}
```

---

## Casos de uso análogos (para demonstrar o padrão)

| # | Caso de uso | Agentes especialistas sugeridos |
|---|-------------|----------------------------------|
| 1 | **Triagem de tickets internos** (este repo) | Classificador / Prioridade / KB / Resposta / Executor |
| 2 | **Onboarding de novo colaborador** | Coletor / Verificador documental / Provisionador IT / E-mail writer / Tracker |
| 3 | **Resposta a RFP comercial** | Parser do edital / Extrator de requisitos / KB técnico / Estimador de esforço / Redator |
| 4 | **Reembolso de despesas** | OCR / Policy checker / Fraud detection / Approver / Payment executor |
| 5 | **Análise de candidatos** | Parser CV / Skill matcher / Cultural fit / Agenda entrevista / Redator feedback |
| 6 | **Monitoramento de SLA** | Coletor métricas / Detector anomalia / Correlacionador / Notifier / War-room creator |
| 7 | **Compliance de contratos** | Parser / Cláusula checker / Risco / Sugestão revisão / Encaminhador |
| 8 | **Atendimento de vendas** | Qualificador lead / KB produto / Pricing / Proposta / CRM updater |

---

## Recursos adicionais

### Documentação oficial
- [n8n AI & LangChain nodes](https://docs.n8n.io/integrations/builtin/cluster-nodes/)
- [n8n AI Agent node — ReAct e Tools Agent](https://docs.n8n.io/integrations/builtin/cluster-nodes/root-nodes/n8n-nodes-langchain.agent/)
- [Anthropic — Building effective agents](https://www.anthropic.com/engineering/building-effective-agents)
- [Anthropic — Claude models & pricing](https://docs.claude.com/en/docs/about-claude/models/overview)
- [ReAct: Synergizing Reasoning and Acting in Language Models (Yao et al. 2023)](https://arxiv.org/abs/2210.03629)

### Artigos recomendados
- "Agentic AI with n8n: Building Multi-Agent Workflows" — Max Tkachenko (Medium)
- "Deep dive into the n8n LangChain nodes" — Tom Stevens (Medium)
- "Why ReAct beats simple chain-of-thought for tool use" — Harrison Chase (LangChain blog)
- "From RAG to Agents: the missing middle" — Pinecone Engineering blog
- "Designing robust agent loops — lessons from production" — Anthropic Engineering blog

### Código-fonte de referência
- [n8n-io/self-hosted-ai-starter-kit](https://github.com/n8n-io/self-hosted-ai-starter-kit)
- [langchain-ai/langgraph](https://github.com/langchain-ai/langgraph)
- [anthropics/anthropic-cookbook](https://github.com/anthropics/anthropic-cookbook)

---

## Licença

Material didático. Exemplos e arquivos podem ser reutilizados em aulas, bootcamps e treinamentos internos.
