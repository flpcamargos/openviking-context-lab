# Experimento de contexto: dados e evidências

Material de apoio do experimento descrito no [README do projeto](../README.md): resultado de cada rodada, uma tabela consolidada e as evidências que sustentam as conclusões.

## Conteúdo

```text
docs/
├── README.md                    # este arquivo
├── results-summary.csv          # as rodadas da etapa 1, uma por linha
├── results-summary-etapa-2.csv  # as rodadas da etapa 2, com as mesmas colunas
├── results-summary-etapa-3.csv  # as rodadas do cenário F
├── specs/aprovacao-ordens.md    # a spec que o agente implementa
├── results/
│   ├── claude/
│   │   ├── analise.md           # tabelas geradas pelo scripts/analyze.mjs
│   │   ├── comparativo.svg      # custo, tokens e convenções, um ponto por rodada
│   │   ├── primeira-entrega.json  # as entregas que falharam, avaliadas sem o teste que não compilava
│   │   ├── piloto/              # 1 rodada por cenário; não conta para o resultado
│   │   └── principal/           # 5 rodadas por cenário
│   ├── codex/                   # os mesmos arquivos, com 3 rodadas por cenário em principal/
│   │   └── piloto/              # 1 rodada por cenário; inválido, só registro (evidência 03)
│   ├── ingestao-openviking.json # tempo e tokens para indexar a pasta contexto/
│   ├── etapa-2/                 # a mesma estrutura, com o contexto grande e 5 rodadas por cenário nos dois agentes
│   └── etapa-3/                 # o cenário F; a análise dele junta as rodadas da etapa 2
├── evidence/
│   ├── 01-openviking-leu-quase-tudo.md
│   ├── 02-primeira-entrega-sem-contexto.md
│   ├── 03-erros-de-medicao.md
│   ├── 04-codex-nao-abriu-o-contexto.md
│   ├── 05-instrucao-e-contexto-grande.md
│   └── 06-pasta-comum-no-lugar-do-servidor.md
└── logs/                        # transcripts e logs da avaliação (~15 MB); fora do git, só na máquina local
```

## `results-summary.csv`

Números com ponto decimal, separador vírgula. Inclui o piloto: filtre por `phase` = `principal` para chegar às tabelas do README.

| Coluna | Significado |
|---|---|
| `agent`, `phase` | `claude` ou `codex`; `piloto` ou `principal` |
| `scenario`, `repetition` | cenário (A a D na etapa 1, B a E na etapa 2, F na etapa 3) e número da rodada |
| `success` | a última entrega passou na aceitação, na regressão e na suíte do projeto |
| `first_try`, `corrections` | passou sem correção; quantas correções recebeu (até 2) |
| `acceptance` | testes de aceitação da última entrega |
| `conventions_passed`, `conventions_total` | convenções seguidas na última entrega |
| `cost_usd` | custo em preço de API, com as correções; vazio no Codex, que não informa |
| `tokens_total` | soma das quatro colunas seguintes |
| `tokens_input`, `tokens_cache_write`, `tokens_cache_read`, `tokens_output` | entrada sem cache, cache gravado, cache lido e saída |
| `openviking_recall_tokens` | tokens que o plugin injetou nos prompts (só em C e E) |
| `openviking_mcp_calls` | chamadas do agente às ferramentas do OpenViking (só em C e E) |
| `tool_calls` | chamadas de ferramenta, com as dos subagentes |
| `failed_test_runs` | execuções de teste que falharam; inclui as falhas esperadas do TDD |
| `denials` | comandos negados pelas permissões, iguais em todos os cenários |
| `seconds` | tempo da sessão do agente, sem a avaliação; só informativo |
| `saw_evaluation` | `true` se o agente abriu a pasta da avaliação, o que invalidaria a rodada |
| `model`, `agent_version`, `fingerprint` | modelo, versão do agente e impressão digital das entradas |

## Linha do tempo

1. **Pergunta:** o `AGENTS.md` completo custa caro? Buscar o contexto sob demanda, com o OpenViking, custa menos?
2. **Desenho:** a mesma spec, quatro formas de entregar o contexto, testes que o agente não vê.
3. **Prova da avaliação:** o projeto sem a mudança tira 0, a solução de referência tira nota máxima, e uma solução que funciona sem seguir as convenções tira 18 de 18 na aceitação e 0 de 15 nas convenções.
4. **Congelamento:** o contexto e a spec foram revisados pelo autor e congelados antes das rodadas principais.
5. **Piloto:** as quatro formas acertaram de primeira. A sem contexto foi a mais barata, com 5 de 15 convenções. O agente já lia quase tudo pelo OpenViking.
6. **Rodadas principais:** A deixou de ser a mais barata, porque quatro das cinco primeiras entregas quebraram um teste existente ([evidência](evidence/02-primeira-entrega-sem-contexto.md)).
7. **O erro:** a primeira análise dava A como quase duas vezes mais cara. O custo das sessões retomadas estava somado em dobro ([evidência](evidence/03-erros-de-medicao.md)).
8. **Resultado corrigido:** no Claude Code, ter contexto muda a qualidade, a forma de entregar pesa pouco, e o resumo enxuto foi o mais barato.
9. **Outro erro, no piloto do Codex:** os cenários A, B e D enxergavam o OpenViking. Corrigido antes das rodadas principais ([evidência](evidence/03-erros-de-medicao.md)).
10. **Réplica com o Codex:** a forma de entregar passou a pesar muito. O `AGENTS.md` funcionou, e com o OpenViking o agente não abriu nenhum documento ([evidência](evidence/04-codex-nao-abriu-o-contexto.md)).
11. **Etapa 2:** o contexto passou de 13,8 KB para 200 KB, e entrou um cenário com instrução para consultar o OpenViking. Os critérios foram escritos antes ([spec](../specs/contexto-grande/spec.md)).
12. **Resultado da etapa 2:** o OpenViking custou 55% menos que o `AGENTS.md` completo no Claude Code, a instrução fez o Codex usar o servidor, e o enxuto continuou o mais barato ([evidência](evidence/05-instrucao-e-contexto-grande.md)).
13. **Etapa 3:** os mesmos arquivos numa pasta comum do repositório, com a mesma instrução. A qualidade foi a mesma nos dois agentes, e o custo, parecido no Claude Code ([evidência](evidence/06-pasta-comum-no-lugar-do-servidor.md)).

## Reproduzir

Os comandos estão no [README do projeto](../README.md#como-rodar). Para refazer só a análise a partir dos `round.json`, sem gastar cota:

```bash
node scripts/analyze.mjs             # etapa 1
ETAPA=2 node scripts/analyze.mjs     # etapa 2
ETAPA=3 node scripts/analyze.mjs     # etapa 3, comparada com a 2
```
