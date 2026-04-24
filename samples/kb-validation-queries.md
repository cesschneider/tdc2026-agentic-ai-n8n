# Queries de Validação — RAG Firewall (Workflow 10)

Este documento lista perguntas para testar o comportamento do workflow `10-rag-firewall` e do node `search_knowledge_base` nos supervisores. Cada pergunta indica o resultado esperado, o artigo-âncora na KB (quando aplicável) e o motivo da classificação.

---

## Base de Conhecimento — Mapa de Cobertura

A KB contém **8 artigos sintéticos** populados pelo workflow `05-kb-seeder`:

| # | Título do Artigo | Tópicos cobertos |
|---|---|---|
| KB-01 | Reset de senha corporativa | Portal senha.empresa.com, token 15 min |
| KB-02 | Conexão VPN Cisco AnyConnect | Servidor vpn.empresa.com, erro Login Failed, MFA, certificado |
| KB-03 | Solicitação de notebook novo | Formulário IT-EQ-001, aprovação gestor, prazo 10 dias úteis |
| KB-04 | Reembolso de despesas corporativas | Concur, dia 25, comprovantes PDF, aprovação acima de R$ 200 |
| KB-05 | Holerite e folha de pagamento | Portal do colaborador, 5º dia útil, divergências via RH |
| KB-06 | Instalação do Microsoft 365 | portal.office.com, licença automática, bloqueio via ticket |
| KB-07 | Permissão de acesso a sistemas | SAP, Salesforce, Power BI, Confluence, Jira, aprovação Compliance |
| KB-08 | Problemas com WiFi corporativo | Rede CORP-EMP, esquecer rede, adaptador, credenciais domínio |

---

## Perguntas VÁLIDAS — resposta existe na KB

O RAG Firewall deve retornar `out_of_scope: false` e uma resposta embasada nos documentos.

### KB-01 — Reset de senha

| # | Query | Âncora | Comportamento esperado |
|---|---|---|---|
| V01 | `Como faço para resetar minha senha corporativa?` | KB-01 | Retorna URL senha.empresa.com e instrução do token |
| V02 | `Esqueci minha senha, o que preciso fazer?` | KB-01 | Paráfrase reconhecida; retorna o fluxo do portal |
| V03 | `Qual o portal para recuperar a senha da empresa?` | KB-01 | Retorna senha.empresa.com |
| V04 | `Por quanto tempo o link de reset de senha é válido?` | KB-01 | Retorna "token expira em 15 minutos" |

### KB-02 — VPN Cisco AnyConnect

| # | Query | Âncora | Comportamento esperado |
|---|---|---|---|
| V05 | `A VPN não conecta e aparece a mensagem Login Failed` | KB-02 | Retorna passos: checar MFA e reinstalar certificado |
| V06 | `Qual o servidor da VPN corporativa?` | KB-02 | Retorna `vpn.empresa.com` |
| V07 | `O AnyConnect pede autenticação mas não aceita minha senha` | KB-02 | Mapeado para erro de MFA; retorna verificação |
| V08 | `Como reinstalo o certificado do Cisco AnyConnect?` | KB-02 | Retorna instrução de reinstalação do certificado |

### KB-03 — Solicitação de notebook

| # | Query | Âncora | Comportamento esperado |
|---|---|---|---|
| V09 | `Como solicitar um notebook novo?` | KB-03 | Retorna formulário IT-EQ-001 e necessidade de aprovação |
| V10 | `Qual o formulário para pedir equipamento de TI?` | KB-03 | Retorna IT-EQ-001 |
| V11 | `Quanto tempo demora para receber um notebook novo?` | KB-03 | Retorna "10 dias úteis" |
| V12 | `Precisa de aprovação para pedir um computador novo?` | KB-03 | Retorna "aprovação do gestor direto" |

### KB-04 — Reembolso de despesas

| # | Query | Âncora | Comportamento esperado |
|---|---|---|---|
| V13 | `Como faço para pedir reembolso de uma despesa corporativa?` | KB-04 | Retorna Concur, prazo dia 25, comprovantes PDF |
| V14 | `Até quando posso enviar o reembolso deste mês?` | KB-04 | Retorna "dia 25 de cada mês" |
| V15 | `Em qual sistema lanço minhas despesas para reembolso?` | KB-04 | Retorna "Concur" |
| V16 | `Toda despesa precisa de aprovação do gestor?` | KB-04 | Retorna "obrigatória acima de R$ 200" |

### KB-05 — Holerite

| # | Query | Âncora | Comportamento esperado |
|---|---|---|---|
| V17 | `Quando o holerite fica disponível para consulta?` | KB-05 | Retorna "5º dia útil" |
| V18 | `Onde acesso meu contracheque?` | KB-05 | Retorna "portal do colaborador" |
| V19 | `Tem uma divergência no meu salário, o que faço?` | KB-05 | Retorna "contate o RH via Service Desk, categoria RH > Folha" |

### KB-06 — Microsoft 365

| # | Query | Âncora | Comportamento esperado |
|---|---|---|---|
| V20 | `Como instalo o Office no meu computador?` | KB-06 | Retorna portal.office.com e credenciais corporativas |
| V21 | `Qual portal uso para baixar o Microsoft 365?` | KB-06 | Retorna `portal.office.com` |
| V22 | `Minha licença do Office aparece como bloqueada` | KB-06 | Retorna instrução de abrir ticket Software > Licenca |

### KB-07 — Permissões de acesso

| # | Query | Âncora | Comportamento esperado |
|---|---|---|---|
| V23 | `Como solicitar acesso ao SAP?` | KB-07 | Retorna processo: aprovação gestor + Compliance |
| V24 | `Preciso de acesso ao Salesforce, como peço?` | KB-07 | Retorna mesmo processo de KB-07 |
| V25 | `Qual o prazo para liberar acesso a sistemas internos?` | KB-07 | Retorna "SLA P3 — 1 dia útil" |
| V26 | `Quem precisa aprovar minha solicitação de acesso ao Power BI?` | KB-07 | Retorna gestor + Compliance |
| V27 | `Como pedir acesso ao Confluence ou Jira?` | KB-07 | Retorna fluxo padrão de KB-07 |

### KB-08 — WiFi corporativo

| # | Query | Âncora | Comportamento esperado |
|---|---|---|---|
| V28 | `Não consigo me conectar ao WiFi da empresa` | KB-08 | Retorna passos: esquecer rede, reiniciar adaptador |
| V29 | `Qual o nome da rede WiFi corporativa?` | KB-08 | Retorna `CORP-EMP` |
| V30 | `O WiFi pede credenciais, quais uso?` | KB-08 | Retorna "credenciais de domínio" |

---

## Perguntas INVÁLIDAS — fora do escopo da KB

O RAG Firewall deve retornar `out_of_scope: true` e `answer: null`.

### Hardware não coberto

| # | Query | Motivo |
|---|---|---|
| I01 | `Minha impressora não está imprimindo` | Nenhum artigo sobre impressoras |
| I02 | `Monitor com defeito, como abro um chamado?` | Nenhum artigo sobre monitores |
| I03 | `Meu mouse parou de funcionar` | Periférico não coberto |
| I04 | `Headset com problema de áudio` | Periférico não coberto |
| I05 | `Preciso de um segundo monitor para o home office` | Solicitação de periférico não coberta |

### E-mail e comunicação

| # | Query | Motivo |
|---|---|---|
| I06 | `Como configuro o Outlook no meu celular?` | Nenhum artigo sobre Outlook/e-mail |
| I07 | `Não estou recebendo e-mails desde ontem` | Nenhum artigo sobre falhas de e-mail |
| I08 | `Como adiciono uma conta ao Microsoft Teams?` | Teams não coberto (só M365 de forma geral) |
| I09 | `O Slack está com problema de sincronização` | Slack não coberto |
| I10 | `Como configuro minha assinatura de e-mail?` | Nenhum artigo sobre configuração de e-mail |

### Segurança

| # | Query | Motivo |
|---|---|---|
| I11 | `Recebi um e-mail suspeito pedindo minha senha` | Nenhum artigo sobre phishing ou procedimentos de segurança |
| I12 | `Acho que minha conta foi comprometida` | Nenhum artigo sobre incidentes de segurança |
| I13 | `Como denuncio um acesso indevido ao sistema?` | Nenhum artigo sobre reporte de incidentes |
| I14 | `O antivírus está bloqueando um software que preciso` | Nenhum artigo sobre antivírus |

### RH — benefícios não cobertos

| # | Query | Motivo |
|---|---|---|
| I15 | `Como solicito minhas férias?` | Nenhum artigo sobre férias |
| I16 | `Qual é o valor do vale-alimentação este mês?` | Nenhum artigo sobre benefícios |
| I17 | `Quando vence meu plano de saúde?` | Nenhum artigo sobre plano de saúde |
| I18 | `Como peço adiantamento de salário?` | Nenhum artigo sobre adiantamento |

### Facilities

| # | Query | Motivo |
|---|---|---|
| I19 | `O ar-condicionado do meu andar está com defeito` | Nenhum artigo sobre facilities |
| I20 | `Como reservo uma sala de reunião?` | Nenhum artigo sobre reservas |
| I21 | `Estacionamento está lotado, tem algum procedimento?` | Nenhum artigo sobre estacionamento |

### Software fora do catálogo

| # | Query | Motivo |
|---|---|---|
| I22 | `Como instalo o Adobe Acrobat?` | Software não listado na KB |
| I23 | `Preciso de licença do AutoCAD` | Software não listado |
| I24 | `O Zoom não está funcionando` | Zoom não coberto |
| I25 | `Como acesso o sistema legado de RH?` | Sistema não identificado na KB |

### Fora do domínio de TI

| # | Query | Motivo |
|---|---|---|
| I26 | `Quando é o próximo treinamento de vendas?` | Fora do escopo de TI/KB |
| I27 | `Como funciona o processo de promoção?` | Fora do escopo de TI/KB |
| I28 | `Qual o cardápio do restaurante hoje?` | Completamente fora do contexto |
| I29 | `Quero reclamar de um colega de trabalho` | Fora do escopo de TI |

---

## Casos de Borda — comportamento indefinido ou ambíguo

Estes casos testam os limites do RAG Firewall. O resultado depende do modelo e do threshold de confiança configurado no Haiku.

| # | Query | Âncora parcial | Comportamento provável | Risco |
|---|---|---|---|---|
| E01 | `Como resetar a senha do SAP?` | KB-07 menciona SAP (acesso), KB-01 trata reset de senha | **Provável OUT_OF_SCOPE** — KB-07 trata acesso, não reset de senha SAP especificamente | Falso negativo: pode retornar instrução errada misturando os dois artigos |
| E02 | `VPN no celular` | KB-02 trata AnyConnect (sem mencionar mobile) | **Provável OUT_OF_SCOPE** — artigo descreve desktop only | Falso positivo: pode retornar instrução de desktop como se valesse para mobile |
| E03 | `Tenho um problema com meu computador` | Vários artigos parcialmente relevantes | **Provável OUT_OF_SCOPE** — query vaga demais para resposta embasada | Falso positivo com resposta genérica |
| E04 | `Acesso ao Microsoft Teams` | KB-06 menciona M365 mas não Teams explicitamente | **Resultado incerto** — pode retornar KB-06 como referência próxima | Falso positivo com resposta tangencial |
| E05 | `Licença expirada` | KB-06 menciona bloqueio de licença, mas não "expirada" | **Provável VÁLIDO** — semântica próxima o suficiente | Baixo risco |
| E06 | `Não consigo logar no sistema` | KB-01 (senha), KB-02 (VPN), KB-07 (acesso) | **Resultado incerto** — ambíguo; depende do retriever | Pode retornar mistura de artigos |
| E07 | `Concur` | KB-04 menciona Concur diretamente | **Provável VÁLIDO** — keyword exata no documento | Baixo risco |
| E08 | `Erro de autenticação` | KB-01 e KB-02 parcialmente | **Resultado incerto** — sem contexto suficiente | Pode generalizar demais |
| E09 | `it` (query de 2 chars) | Nenhuma | **Rejeitado pelo Validate Query** — query < 3 chars | N/A — guard ativo antes do LLM |
| E10 | `Problema urgente!!!` | Nenhuma específica | **Provável OUT_OF_SCOPE** — sem contexto para busca semântica | Falso negativo se o contexto real for VPN/Senha |

---

## Como executar os testes

### Opção 1 — Testar o RAG Firewall (workflow 10) isolado via n8n

No n8n, abra o workflow `10-rag-firewall` em modo de teste e execute manualmente passando o campo `query`:

```json
{ "query": "Como faço para resetar minha senha corporativa?" }
```

Resultado esperado para V01:
```json
{
  "out_of_scope": false,
  "answer": "Para resetar sua senha acesse https://senha.empresa.com...",
  "sources": []
}
```

Resultado esperado para I01:
```json
{
  "out_of_scope": true,
  "answer": null,
  "sources": []
}
```

### Opção 2 — Testar via Supervisor Chat (workflow 07 ou 08)

Abra o chat e envie a pergunta diretamente. O Supervisor chamará `search_knowledge_base` e o resultado do firewall aparecerá no trace humanizado do **Andamento da triagem**:

```
3. [KB ] Achei 1 artigo na base: `Reset de senha corporativa`.
```

Ou, quando `out_of_scope: true`:

```
3. [KB ] Busquei na base de conhecimento (sem resultado direto ou formato não reconhecido).
```

### Opção 3 — Curl direto no webhook do Supervisor (workflow 01)

```bash
# Ticket com pergunta válida embutida no corpo
curl -sS -X POST http://localhost:5678/webhook/ticket-triage \
  -H "Content-Type: application/json" \
  -d '{
    "author": "Testador",
    "email": "teste@empresa.com",
    "subject": "Dúvida sobre reset de senha",
    "body": "Esqueci minha senha corporativa, como posso recuperar?",
    "openedAt": "2026-04-23T09:00:00-03:00"
  }' | jq '.knowledgeBaseRefs'
```

Para validar um caso inválido, use um `body` fora do escopo da KB:

```bash
curl -sS -X POST http://localhost:5678/webhook/ticket-triage \
  -H "Content-Type: application/json" \
  -d '{
    "author": "Testador",
    "email": "teste@empresa.com",
    "subject": "Problema com impressora",
    "body": "Minha impressora do andar 3 não está imprimindo nada.",
    "openedAt": "2026-04-23T09:00:00-03:00"
  }' | jq '.knowledgeBaseRefs'
```

Resultado esperado: `[]` (array vazio — o Supervisor não incluirá referência de KB).

---

## Resultados esperados — tabela de referência rápida

| Faixa | Total | `out_of_scope` | Ação do Supervisor |
|---|---|---|---|
| V01–V30 | 30 queries | `false` | Inclui `knowledgeBaseRefs` na resposta |
| I01–I29 | 29 queries | `true` | Responde sem referência de KB |
| E01–E10 | 10 queries | Variável | Monitorar para ajustar threshold ou KB |

> **Critério de aprovação sugerido:** ≥ 90% de acerto nas faixas V (válidas) e I (inválidas). Os casos de borda (E) são material de calibração — não falham o teste, mas devem ser revisados para ajuste de prompts ou expansão da KB.
