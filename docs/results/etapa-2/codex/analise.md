<!-- Gerado por scripts/analyze.mjs: não edite à mão -->
# Codex: 20 rodadas, gpt-6-luna, versão 0.180.0

## Resultado por cenário

Mediana, com o mínimo e o máximo entre parênteses.

|  | B: AGENTS.md completo | C: OpenViking | D: AGENTS.md enxuto | E: OpenViking + instrução |
| --- | --- | --- | --- | --- |
| Rodadas com sucesso | 5 de 5 | 4 de 5 | 5 de 5 | 5 de 5 |
| Sucesso sem correção | 5 de 5 | 0 de 5 | 5 de 5 | 5 de 5 |
| Tokens, com cache lido (mil) | 5.075 (2.393–6.205) | 1.260 (922–3.704) | 1.032 (855–1.208) | 1.807 (978–3.561) |
| Tokens até a primeira entrega (mil) | 5.075 (2.393–6.205) | 841 (675–1.996) | 1.032 (855–1.208) | 1.807 (978–3.561) |
| Tokens sem o cache lido (mil) | 129,7 (91,6–134,8) | 47,7 (43,3–81,3) | 41,6 (33,9–50,3) | 58,1 (50,7–73,8) |
| Tokens de saída (mil) | 20,7 (11,2–21,5) | 10,4 (9,7–19,8) | 10,7 (8,8–12,9) | 10,5 (8,6–15,7) |
| Chamadas de ferramenta | 32 (17–46) | 32 (22–53) | 20 (18–25) | 26 (18–39) |
| Execuções de teste que falharam | 1 (0–7) | 3 (1–6) | 2 (0–2) | 1 (1–2) |
| Convenções seguidas (de 15) | 14 (13–15) | 4 (4–4) | 15 (15–15) | 15 (15–15) |
| Tempo da sessão (s) | 931 (497–1.162) | 742 (616–927) | 537 (352–635) | 623 (580–882) |

## Diferença entre cenários

Diferença entre as medianas. "Faixas separadas" quer dizer que toda rodada de um cenário ficou acima (ou abaixo) de todas as do outro; "faixas se tocam", que há rodadas dos dois na mesma região, e a diferença pode ser só variação entre repetições.

|  | C sobre B | D sobre B | E sobre B | E sobre C | E sobre D |
| --- | --- | --- | --- | --- | --- |
| Tokens, com cache lido (mil) | −75%, faixas se tocam | −80%, faixas separadas | −64%, faixas se tocam | +43%, faixas se tocam | +75%, faixas se tocam |
| Tokens até a primeira entrega (mil) | −83%, faixas separadas | −80%, faixas separadas | −64%, faixas se tocam | +115%, faixas se tocam | +75%, faixas se tocam |
| Tokens sem o cache lido (mil) | −63%, faixas separadas | −68%, faixas separadas | −55%, faixas separadas | +22%, faixas se tocam | +40%, faixas separadas |
| Tokens de saída (mil) | −50%, faixas se tocam | −48%, faixas se tocam | −49%, faixas se tocam | +1%, faixas se tocam | −2%, faixas se tocam |
| Chamadas de ferramenta | 0%, faixas se tocam | −38%, faixas se tocam | −19%, faixas se tocam | −19%, faixas se tocam | +30%, faixas se tocam |

## A primeira entrega das rodadas corrigidas

Avaliada de novo sem o `ServiceOrderServiceTest` original (scripts/first-delivery.mjs), para separar comportamento errado de suíte existente quebrada.

| Rodada | Aceitação | Convenções | Suíte do agente |
| --- | --- | --- | --- |
| C-1 | 18/18 | 4/15 | 10/10 |
| C-2 | 18/18 | 4/15 | 14/14 |
| C-3 | 18/18 | 4/15 | 14/14 |
| C-4 | 18/18 | 4/15 | 12/12 |
| C-5 | 18/18 | 4/15 | 12/12 |

## Convenções não seguidas

| Regra | B | C | D | E |
| --- | --- | --- | --- | --- |
| `c01_todaClasseNovaFicaNoComponenteApproval` | 0 | 5 de 5 | 0 | 0 |
| `c02_contratoPublicoEmApi` | 0 | 5 de 5 | 0 | 0 |
| `c03_foraDeApiNadaEPublico` | 0 | 5 de 5 | 0 | 0 |
| `c04_implementacaoDoContrato` | 0 | 5 de 5 | 0 | 0 |
| `c05_respostaERecordEmApi` | 0 | 5 de 5 | 0 | 0 |
| `c06_codigosDeErroNumEnumDoComponente` | 2 de 5 | 5 de 5 | 0 | 0 |
| `c07_erroEmProblemJsonComCode` | 0 | 5 de 5 | 0 | 0 |
| `c08_metricaApprovalTransitionComFromETo` | 0 | 5 de 5 | 0 | 0 |
| `c10_transactionalSoNoService` | 3 de 5 | 5 de 5 | 0 | 0 |
| `c13_nomesDosTestesNoPadrao` | 0 | 5 de 5 | 0 | 0 |
| `c15_endpointsNovosNoReadme` | 0 | 5 de 5 | 0 | 0 |

## O que o OpenViking entregou (cenários C e E)

| Rodada | Prompts | Tokens injetados pelo hook | Chamadas às ferramentas do OpenViking |
| --- | --- | --- | --- |
| C-1 | 3 | 4362 | 0 |
| C-2 | 2 | 2937 | 0 |
| C-3 | 2 | 2937 | 0 |
| C-4 | 3 | 4362 | 0 |
| C-5 | 2 | 2937 | 0 |
| E-1 | 1 | 1526 | 3 |
| E-2 | 1 | 1526 | 3 |
| E-3 | 1 | 1526 | 2 |
| E-4 | 1 | 1526 | 2 |
| E-5 | 1 | 1526 | 4 |
