# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

---

## Idioma

Todas as alterações de código, comentários, mensagens de commit e respostas neste projeto devem ser feitas em **português brasileiro (PT-BR)**. Ao editar snippets JavaScript, mantenha comentários em PT-BR. Ao criar novos nodes ou workflows, use nomenclatura em PT-BR.

---

## Visão geral

Sistema multi-agente de triagem de tickets de TI usando o padrão **ReAct** (Reason + Act + Observe) no n8n. O Supervisor orquestra sub-agentes especialistas via tool calls nativas do n8n (LangChain Tools Agent). Há 4 variantes de crescente sofisticação (workflows 01, 07, 08 e o firewall 10), todas compartilhando os mesmos 3 sub-agentes (02, 03, 04).

**Stack:**
- n8n 1.70+ — orquestrador de fluxo e runtime dos agentes
- Claude Sonnet 4.6 (`claude-sonnet-4-6`) — Supervisor e agente de resposta
- Claude Haiku 4.5 (`claude-haiku-4-5-20251001`) — Classificador e Prioridade (custo baixo)
- OpenAI `text-embedding-3-small` — embeddings para o vector store
- Simple Vector Store (in-memory, nativo do n8n) — RAG da knowledge base

---

## Comandos

### Subir o n8n (Docker)

```bash
docker run -it --rm \
  --name n8n \
  -p 5678:5678 \
  -e N8N_SECURE_COOKIE=false \
  -e N8N_RUNNERS_ENABLED=true \
  -v n8n_data:/home/node/.n8n \
  n8nio/n8n:latest
```

Interface disponível em `http://localhost:5678`.

### Testar o Supervisor (workflow 01 ou 07)

```bash
# Usa o payload em samples/payload-exemplo.json
N8N_WEBHOOK_URL=http://localhost:5678/webhook/ticket-triage \
  bash samples/curl-test.sh
```

### Testar o mock de ticketing (workflow 06) isolado

```bash
bash samples/test-mock-ticketing.sh

# Apontando para outro host:
MOCK_URL=http://n8n.local:5678/webhook/mock-ticketing \
  bash samples/test-mock-ticketing.sh
```

### Ordem de importação dos workflows (obrigatória)

Os nodes `Tool: *` nos supervisores precisam dos IDs reais dos sub-workflows. Importar sempre nesta ordem:

```
# Variante 1 (webhook headless):  05 → 02 → 03 → 04 → 06 → 01
# Variante 2 (chat + memória):    05 → 02 → 03 → 04 → 06 → 07
# Variante 3 (EID + perfil):      05 → 02 → 03 → 04 → 06 → 08 → 09
# RAG Firewall (extra):           importar 10 após o 05
```

Após importar: selecionar credenciais Anthropic e OpenAI nos nodes; executar `05` uma vez para popular o vector store; ativar `06` em Production.

---

## Mapa de workflows e dependências

```
05-kb-seeder         ← executar 1x antes de tudo (popula vector store)
  └── alimenta → Simple Vector Store (in-memory, compartilhado por referência no n8n)

02-classifier        ← sub-workflow (executeWorkflowTrigger)
03-priority          ← sub-workflow (executeWorkflowTrigger)
04-response          ← sub-workflow (executeWorkflowTrigger)

06-mock-ticketing    ← webhook autônomo, deve estar ativo (Production) antes dos supervisores

01-supervisor        ← chama 02, 03, 04, usa vector store do 05, chama HTTP do 06
07-supervisor-chat   ← mesma lógica do 01, adiciona Chat Trigger + Memory Buffer + Resumir Andamento
08-supervisor-eid    ← mesma lógica do 07, adiciona Identify Employee + Update Profile
  └── depende de → 09-seed-employees (executar 1x para popular perfis demo)

10-rag-firewall      ← sub-workflow opcional, substitui search_knowledge_base inline
```

---

## Convenções dos Code nodes

Os snippets JavaScript dos Code nodes ficam em `n8n/snippets/`. Ao editar um workflow, o código correspondente deve ser mantido sincronizado no arquivo `.js`.

### Schemas de saída dos sub-agentes (02, 03, 04)

Todos usam `executeWorkflowTrigger` + `agent` + `lmChatAnthropic` + `outputParserStructured`. O output é sempre um objeto JSON validado pelo schema:

**02 — Classifier:**
```json
{ "category": "string", "subcategory": "string", "confidence": 0.0-1.0 }
```

**03 — Priority:**
```json
{ "priority": "P1|P2|P3|P4", "impact": "H|M|L", "urgency": "H|M|L", "assigneeQueue": "string" }
```

**04 — Response:**
```json
{ "responseDraft": "string" }
```

### Função `normalize()` (`snippets/07-resumir-andamento.js`)

O `observation` entregue ao Code node pode chegar em 5 formatos diferentes dependendo do tipo de tool e da versão do n8n:

1. Objeto puro: `{ category: 'X' }`
2. Array de items n8n: `[{ json: { category: 'X' } }]`
3. String JSON: `'{"category":"X"}'`
4. String com markdown fence: `` '```json\n{...}\n```' ``
5. String com texto + JSON: `'Found result: {...}'`

Ao adicionar novos agentes: registrar o nome da tool no objeto `icons` e adicionar um `case` na função `friendly()` para o resumo humanizado.

### Formato dos `intermediateSteps` (depuração)

```javascript
[
  {
    action: {
      tool: "classify_category",
      toolInput: { subject: "...", body: "..." },
      log: "Thought: ...\nAction: classify_category\nAction Input: ..."
    },
    observation: { category: "Acesso", subcategory: "VPN", confidence: 0.94 }
    // observation pode ser objeto, array, string ou string JSON — ver normalize()
  }
]
```

Quando o agente não chama nenhuma tool, `intermediateSteps` é array vazio. O node Resumir Andamento trata com `_(sem chamadas de tools nesta interação — apenas conversa)_`.

Para depurar quando o resumo mostrar `undefined`: comparar `observationRawPreview` com `observationParsed` no campo `audit` (visível na aba Executions do n8n).

---

## Persistência com `$getWorkflowStaticData('global')` (workflow 08)

Estrutura do namespace `global`:

```javascript
{
  sessions: {
    "<sessionId>": "<EID>"   // cache sessionId → EID (cross-sessão)
  },
  employees: {
    "EID-1042": { /* perfil completo */ },
    // ...
  }
}
```

**Limitações:** por-workflow, sem query/filtragem, não compartilhável entre instâncias n8n. Para produção: substituir por `Postgres Read/Write`.

`ticketHistory` é limitado a 20 entradas (FIFO) pelo Update Profile. Não alterar sem revisar o impacto no tamanho do `profileContext` injetado no system prompt.

---

## Lógica do Identify Employee (`snippets/08-identify-employee.js`)

```
1. Extrai EID da mensagem atual (regex: /\bEID[-_\s]?(\d{3,6})\b/i)
2. Se não achou na mensagem → consulta cache staticData.sessions[sessionId]
3. EID final = inMessageEid || knownEid
4. Se achou EID novo → persiste sessions[sessionId] = EID
5. Se EID conhecido → carrega employees[EID] (ou cria perfil vazio)
6. Se sem EID → needsEid = true
7. Retorna: { chatInput, sessionId, eid, needsEid, profile, profileContext, memoryKey }
```

Quando `needsEid=true`, o `profileContext` instrui o agente a pedir o EID **antes de qualquer tool call** — o agente não deve chamar `classify_category` sem EID.

O `memoryKey` para o Window Buffer é o EID (se conhecido) ou `anon-<sessionId>`, garantindo continuidade de memória cross-sessão para o mesmo funcionário.

---

## Lógica do Update Profile (`snippets/08-update-profile.js`)

Executa após o Resumir Andamento. Usa `$json.audit` (gerado pelo Resumir Andamento) para:

1. Extrair ticket criado de `audit.ticket`
2. Extrair categoria/prioridade de `audit.tools[].observationParsed`
3. Append em `ticketHistory` (limita a 20 entradas)
4. Incrementar `stats.totalTickets`, `stats.openTickets`, `stats.topCategories[category]`
5. Atualizar `lastInteractionAt`
6. Persistir de volta em `staticData.employees[eid]`

**Guard:** se `ident.needsEid` for true, o node passa o output adiante sem modificar nada.

O bloco de refresh do `interactionSummary` (chamada ao Haiku via `$env.ANTHROPIC_API_KEY`) está comentado — ativar apenas em produção (custo ~$0.0001/turno, latência ~300ms). Não ativar em demos ao vivo.

---

## RAG Firewall — workflow 10

Pipeline de execução:

```
1. Validate Query (Code node)      → rejeita query vazia ou < 3 chars; normaliza lowercase
2. QA Chain (chainRetrievalQa)     → retriever: Simple Vector Store; LLM: Haiku 4.5
                                     prompt: responda APENAS com base nos docs ou responda "OUT_OF_SCOPE"
3. Parse + Strict Gate (Code node) → OUT_OF_SCOPE → { out_of_scope: true, answer: null }
                                     caso contrário  → { out_of_scope: false, answer: string }
```

No system prompt do Supervisor: "Se a tool `search_knowledge_base` retornar `out_of_scope: true`, informe ao usuário que não há artigo na base e prossiga com a triagem sem referência de KB."

---

## Decisões técnicas

- **Haiku nos classificadores, Sonnet no Supervisor e resposta:** Haiku é suficiente para saída JSON determinística (~10x mais barato). Sonnet é necessário para raciocínio multi-step e qualidade textual empática.
- **Simple Vector Store em vez de Pinecone/Qdrant:** zero configuração para fins didáticos. Para produção, substituir pelo node `vectorStorePinecone` ou `vectorStoreQdrant` — apenas o node de storage muda.
- **Static Data em vez de banco externo:** simplicidade didática. Limitação: não compartilhável entre instâncias n8n.
- **Window Buffer direto em vez de `memoryManager` node:** intencional para simplificar. O `memoryManager` é o caminho correto para produção (sliding-window summarization).

---

## Variáveis de ambiente

| Variável | Usado em | Descrição |
|---|---|---|
| `ANTHROPIC_API_KEY` | Todos os workflows | Credencial Anthropic |
| `OPENAI_API_KEY` | 05, 01, 07, 08, 10 | Credencial OpenAI (apenas embeddings) |
| `MOCK_TICKET_WEBHOOK_URL` | 01 | URL do endpoint mock (06 local ou webhook.site) |

Em produção, configurar via **Settings → Credentials** no n8n, não como variáveis de ambiente. Variáveis de ambiente só são necessárias para o bloco opcional de refresh do `interactionSummary`.

---

## Perfis fake para demo (workflow 09)

| EID | Nome | Departamento | Histórico | Tom |
|---|---|---|---|---|
| EID-1042 | Marina Souza | Vendas — SP | 3 tickets (2x VPN, 1x Outlook) | informal |
| EID-1077 | Carlos Mendes | Engenharia — Recife | 0 tickets (primeiro contato) | profissional |
| EID-1099 | Ana Carolina Lopes | Financeiro — BH | 2 tickets (2x Impressora) | formal |

---

## Checklist antes de demo/aula

- [ ] Docker rodando, n8n em `http://localhost:5678`
- [ ] Credenciais Anthropic e OpenAI configuradas na UI do n8n
- [ ] Workflow `05` executado (Manual Trigger) — vector store populado
- [ ] Workflow `06` ativo em Production — `/webhook/mock-ticketing` responde
- [ ] Workflows `02`, `03`, `04` importados e IDs corretos nos supervisores
- [ ] Workflow `09` executado — perfis EID-1042/1077/1099 populados
- [ ] Workflow `07` ou `08` ativo em Production
- [ ] Testar com `bash samples/curl-test.sh` ou Open Chat no n8n
- [ ] Verificar que o mock retorna `ticketId` começando com `TCK-`
