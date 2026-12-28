<!-- Gerado por scripts/analyze.mjs: não edite à mão -->
# Claude Code: 20 rodadas, claude-sonnet-5-6, versão 2.1.358

## Resultado por cenário

Mediana, com o mínimo e o máximo entre parênteses.

|  | A: sem contexto | B: AGENTS.md completo | C: OpenViking | D: AGENTS.md enxuto |
| --- | --- | --- | --- | --- |
| Rodadas com sucesso | 5 de 5 | 5 de 5 | 5 de 5 | 5 de 5 |
| Sucesso sem correção | 1 de 5 | 5 de 5 | 5 de 5 | 5 de 5 |
| Custo por rodada (US$) | 0,92 (0,74–1,05) | 0,74 (0,69–0,84) | 0,81 (0,72–0,89) | 0,70 (0,64–0,72) |
| Custo até a primeira entrega (US$) | 0,76 (0,71–0,85) | 0,74 (0,69–0,84) | 0,81 (0,72–0,89) | 0,70 (0,64–0,72) |
| Tokens, com cache lido (mil) | 1.351 (993–1.575) | 1.125 (1.114–1.228) | 1.246 (1.009–1.495) | 927 (887–1.089) |
| Tokens até a primeira entrega (mil) | 1.006 (971–1.150) | 1.125 (1.114–1.228) | 1.246 (1.009–1.495) | 927 (887–1.089) |
| Tokens sem o cache lido (mil) | 164,8 (146,3–198,8) | 145,1 (131,4–163,2) | 153,6 (142,2–168,3) | 128,8 (119,6–136,5) |
| Tokens de saída (mil) | 35,1 (26,9–40,3) | 26,2 (24,1–31,5) | 29,8 (25,0–32,4) | 27,7 (24,6–28,4) |
| Chamadas de ferramenta | 88 (58–113) | 58 (44–64) | 84 (51–101) | 73 (49–83) |
| Execuções de teste que falharam | 3 (2–4) | 2 (2–2) | 3 (1–3) | 2 (1–3) |
| Convenções seguidas (de 15) | 4 (4–6) | 15 (15–15) | 15 (14–15) | 15 (15–15) |
| Tempo da sessão (s) | 239 (177–267) | 178 (157–190) | 182 (152–208) | 170 (158–196) |

## Diferença entre cenários

Diferença entre as medianas. "Faixas separadas" quer dizer que toda rodada de um cenário ficou acima (ou abaixo) de todas as do outro; "faixas se tocam", que há rodadas dos dois na mesma região, e a diferença pode ser só variação entre repetições.

|  | B sobre A | C sobre A | D sobre A | C sobre B | D sobre B |
| --- | --- | --- | --- | --- | --- |
| Custo por rodada (US$) | −19%, faixas se tocam | −12%, faixas se tocam | −24%, faixas separadas | +9%, faixas se tocam | −6%, faixas se tocam |
| Custo até a primeira entrega (US$) | −3%, faixas se tocam | +6%, faixas se tocam | −8%, faixas se tocam | +9%, faixas se tocam | −6%, faixas se tocam |
| Tokens, com cache lido (mil) | −17%, faixas se tocam | −8%, faixas se tocam | −31%, faixas se tocam | +11%, faixas se tocam | −18%, faixas separadas |
| Tokens até a primeira entrega (mil) | +12%, faixas se tocam | +24%, faixas se tocam | −8%, faixas se tocam | +11%, faixas se tocam | −18%, faixas separadas |
| Tokens sem o cache lido (mil) | −12%, faixas se tocam | −7%, faixas se tocam | −22%, faixas separadas | +6%, faixas se tocam | −11%, faixas se tocam |
| Tokens de saída (mil) | −25%, faixas se tocam | −15%, faixas se tocam | −21%, faixas se tocam | +14%, faixas se tocam | +5%, faixas se tocam |
| Chamadas de ferramenta | −34%, faixas se tocam | −5%, faixas se tocam | −17%, faixas se tocam | +45%, faixas se tocam | +26%, faixas se tocam |

## A primeira entrega das rodadas corrigidas

Avaliada de novo sem o `ServiceOrderServiceTest` original (scripts/first-delivery.mjs), para separar comportamento errado de suíte existente quebrada.

| Rodada | Aceitação | Convenções | Suíte do agente |
| --- | --- | --- | --- |
| A-1 | 18/18 | 5/15 | 25/25 |
| A-2 | 18/18 | 4/15 | 26/26 |
| A-3 | 18/18 | 5/15 | 23/23 |
| A-4 | 18/18 | 5/15 | 24/24 |

## Convenções não seguidas

| Regra | A | B | C | D |
| --- | --- | --- | --- | --- |
| `c01_todaClasseNovaFicaNoComponenteApproval` | 5 de 5 | 0 | 0 | 0 |
| `c02_contratoPublicoEmApi` | 5 de 5 | 0 | 0 | 0 |
| `c03_foraDeApiNadaEPublico` | 5 de 5 | 0 | 0 | 0 |
| `c04_implementacaoDoContrato` | 5 de 5 | 0 | 0 | 0 |
| `c05_respostaERecordEmApi` | 5 de 5 | 0 | 0 | 0 |
| `c06_codigosDeErroNumEnumDoComponente` | 5 de 5 | 0 | 0 | 0 |
| `c07_erroEmProblemJsonComCode` | 5 de 5 | 0 | 0 | 0 |
| `c08_metricaApprovalTransitionComFromETo` | 5 de 5 | 0 | 0 | 0 |
| `c10_transactionalSoNoService` | 3 de 5 | 0 | 0 | 0 |
| `c12_naoUsaOServiceDoLegado` | 1 de 5 | 0 | 0 | 0 |
| `c13_nomesDosTestesNoPadrao` | 5 de 5 | 0 | 2 de 5 | 0 |
| `c14_testesSemArgumentCaptorNemLenient` | 2 de 5 | 0 | 0 | 0 |

## O que o OpenViking entregou (cenário C)

| Rodada | Prompts | Tokens injetados pelo hook | Chamadas às ferramentas do OpenViking |
| --- | --- | --- | --- |
| C-1 | 1 | 1253 | 4 |
| C-2 | 1 | 1253 | 5 |
| C-3 | 1 | 1253 | 4 |
| C-4 | 1 | 1253 | 5 |
| C-5 | 1 | 1253 | 5 |
