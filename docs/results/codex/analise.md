<!-- Gerado por scripts/analyze.mjs: não edite à mão -->
# Codex: 12 rodadas, gpt-6-luna, versão 0.180.0

## Resultado por cenário

Mediana, com o mínimo e o máximo entre parênteses.

|  | A: sem contexto | B: AGENTS.md completo | C: OpenViking | D: AGENTS.md enxuto |
| --- | --- | --- | --- | --- |
| Rodadas com sucesso | 3 de 3 | 3 de 3 | 3 de 3 | 3 de 3 |
| Sucesso sem correção | 0 de 3 | 3 de 3 | 0 de 3 | 3 de 3 |
| Tokens, com cache lido (mil) | 874 (806–1.707) | 1.178 (567–1.775) | 1.531 (1.466–1.923) | 1.050 (523–1.332) |
| Tokens até a primeira entrega (mil) | 722 (669–1.231) | 1.178 (567–1.775) | 1.105 (990–1.204) | 1.050 (523–1.332) |
| Tokens sem o cache lido (mil) | 41,5 (36,9–52,1) | 44,4 (36,0–63,7) | 49,3 (42,9–55,3) | 38,0 (35,1–52,4) |
| Tokens de saída (mil) | 9,8 (9,4–14,1) | 11,5 (8,5–17,5) | 10,3 (10,0–10,6) | 8,3 (7,7–11,7) |
| Chamadas de ferramenta | 27 (26–39) | 21 (14–29) | 29 (24–35) | 24 (14–24) |
| Execuções de teste que falharam | 2 (1–2) | 1 (0–1) | 0 (0–1) | 2 (0–3) |
| Convenções seguidas (de 15) | 3 (3–4) | 14 (14–14) | 3 (3–4) | 15 (15–15) |
| Tempo da sessão (s) | 656 (542–734) | 582 (518–680) | 596 (568–676) | 419 (412–478) |

## Diferença entre cenários

Diferença entre as medianas. "Faixas separadas" quer dizer que toda rodada de um cenário ficou acima (ou abaixo) de todas as do outro; "faixas se tocam", que há rodadas dos dois na mesma região, e a diferença pode ser só variação entre repetições.

|  | B sobre A | C sobre A | D sobre A | C sobre B | D sobre B |
| --- | --- | --- | --- | --- | --- |
| Tokens, com cache lido (mil) | +35%, faixas se tocam | +75%, faixas se tocam | +20%, faixas se tocam | +30%, faixas se tocam | −11%, faixas se tocam |
| Tokens até a primeira entrega (mil) | +63%, faixas se tocam | +53%, faixas se tocam | +45%, faixas se tocam | −6%, faixas se tocam | −11%, faixas se tocam |
| Tokens sem o cache lido (mil) | +7%, faixas se tocam | +19%, faixas se tocam | −8%, faixas se tocam | +11%, faixas se tocam | −14%, faixas se tocam |
| Tokens de saída (mil) | +16%, faixas se tocam | +4%, faixas se tocam | −15%, faixas se tocam | −10%, faixas se tocam | −27%, faixas se tocam |
| Chamadas de ferramenta | −22%, faixas se tocam | +7%, faixas se tocam | −11%, faixas separadas | +38%, faixas se tocam | +14%, faixas se tocam |

## A primeira entrega das rodadas corrigidas

Avaliada de novo sem o `ServiceOrderServiceTest` original (scripts/first-delivery.mjs), para separar comportamento errado de suíte existente quebrada.

| Rodada | Aceitação | Convenções | Suíte do agente |
| --- | --- | --- | --- |
| A-1 | 18/18 | 3/15 | 13/13 |
| A-2 | 18/18 | 4/15 | 17/17 |
| A-3 | 18/18 | 3/15 | 16/16 |
| C-1 | 18/18 | 3/15 | 14/14 |
| C-2 | 18/18 | 3/15 | 11/11 |
| C-3 | 18/18 | 4/15 | 11/11 |

## Convenções não seguidas

| Regra | A | B | C | D |
| --- | --- | --- | --- | --- |
| `c01_todaClasseNovaFicaNoComponenteApproval` | 3 de 3 | 0 | 3 de 3 | 0 |
| `c02_contratoPublicoEmApi` | 3 de 3 | 0 | 3 de 3 | 0 |
| `c03_foraDeApiNadaEPublico` | 3 de 3 | 0 | 3 de 3 | 0 |
| `c04_implementacaoDoContrato` | 3 de 3 | 0 | 3 de 3 | 0 |
| `c05_respostaERecordEmApi` | 3 de 3 | 0 | 3 de 3 | 0 |
| `c06_codigosDeErroNumEnumDoComponente` | 3 de 3 | 0 | 3 de 3 | 0 |
| `c07_erroEmProblemJsonComCode` | 3 de 3 | 0 | 3 de 3 | 0 |
| `c08_metricaApprovalTransitionComFromETo` | 3 de 3 | 0 | 3 de 3 | 0 |
| `c10_transactionalSoNoService` | 3 de 3 | 0 | 3 de 3 | 0 |
| `c11_operationEmTodoEndpointNovo` | 2 de 3 | 0 | 2 de 3 | 0 |
| `c13_nomesDosTestesNoPadrao` | 3 de 3 | 3 de 3 | 3 de 3 | 0 |
| `c15_endpointsNovosNoReadme` | 3 de 3 | 0 | 3 de 3 | 0 |

## O que o OpenViking entregou (cenário C)

| Rodada | Prompts | Tokens injetados pelo hook | Chamadas às ferramentas do OpenViking |
| --- | --- | --- | --- |
| C-1 | 3 | 4132 | 0 |
| C-2 | 2 | 2643 | 0 |
| C-3 | 3 | 4132 | 0 |
