<!-- Gerado por scripts/analyze.mjs: não edite à mão -->
# Codex: 25 rodadas, gpt-6-luna, versão 0.180.0

## Resultado por cenário

Mediana, com o mínimo e o máximo entre parênteses.

|  | B: AGENTS.md completo | C: OpenViking | D: AGENTS.md enxuto | E: OpenViking + instrução | F: docs/ + instrução |
| --- | --- | --- | --- | --- | --- |
| Rodadas com sucesso | 5 de 5 | 4 de 5 | 5 de 5 | 5 de 5 | 5 de 5 |
| Sucesso sem correção | 5 de 5 | 0 de 5 | 5 de 5 | 5 de 5 | 5 de 5 |
| Tokens, com cache lido (mil) | 5.075 (2.393–6.205) | 1.260 (922–3.704) | 1.032 (855–1.208) | 1.807 (978–3.561) | 1.601 (1.102–2.758) |
| Tokens até a primeira entrega (mil) | 5.075 (2.393–6.205) | 841 (675–1.996) | 1.032 (855–1.208) | 1.807 (978–3.561) | 1.601 (1.102–2.758) |
| Tokens sem o cache lido (mil) | 129,7 (91,6–134,8) | 47,7 (43,3–81,3) | 41,6 (33,9–50,3) | 58,1 (50,7–73,8) | 53,2 (39,1–68,4) |
| Tokens de saída (mil) | 20,7 (11,2–21,5) | 10,4 (9,7–19,8) | 10,7 (8,8–12,9) | 10,5 (8,6–15,7) | 13,6 (10,4–18,7) |
| Chamadas de ferramenta | 32 (17–46) | 32 (22–53) | 20 (18–25) | 26 (18–39) | 38 (18–40) |
| Execuções de teste que falharam | 1 (0–7) | 3 (1–6) | 2 (0–2) | 1 (1–2) | 2 (1–5) |
| Convenções seguidas (de 15) | 14 (13–15) | 4 (4–4) | 15 (15–15) | 15 (15–15) | 15 (14–15) |
| Tempo da sessão (s) | 931 (497–1.162) | 742 (616–927) | 537 (352–635) | 623 (580–882) | 871 (402–1.049) |

## Diferença entre cenários

Diferença entre as medianas. "Faixas separadas" quer dizer que toda rodada de um cenário ficou acima (ou abaixo) de todas as do outro; "faixas se tocam", que há rodadas dos dois na mesma região, e a diferença pode ser só variação entre repetições.

|  | C sobre B | D sobre B | E sobre B | E sobre C | E sobre D | F sobre B | F sobre C | F sobre D | F sobre E |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Tokens, com cache lido (mil) | −75%, faixas se tocam | −80%, faixas separadas | −64%, faixas se tocam | +43%, faixas se tocam | +75%, faixas se tocam | −68%, faixas se tocam | +27%, faixas se tocam | +55%, faixas se tocam | −11%, faixas se tocam |
| Tokens até a primeira entrega (mil) | −83%, faixas separadas | −80%, faixas separadas | −64%, faixas se tocam | +115%, faixas se tocam | +75%, faixas se tocam | −68%, faixas se tocam | +90%, faixas se tocam | +55%, faixas se tocam | −11%, faixas se tocam |
| Tokens sem o cache lido (mil) | −63%, faixas separadas | −68%, faixas separadas | −55%, faixas separadas | +22%, faixas se tocam | +40%, faixas separadas | −59%, faixas separadas | +11%, faixas se tocam | +28%, faixas se tocam | −8%, faixas se tocam |
| Tokens de saída (mil) | −50%, faixas se tocam | −48%, faixas se tocam | −49%, faixas se tocam | +1%, faixas se tocam | −2%, faixas se tocam | −34%, faixas se tocam | +31%, faixas se tocam | +27%, faixas se tocam | +29%, faixas se tocam |
| Chamadas de ferramenta | 0%, faixas se tocam | −38%, faixas se tocam | −19%, faixas se tocam | −19%, faixas se tocam | +30%, faixas se tocam | +19%, faixas se tocam | +19%, faixas se tocam | +90%, faixas se tocam | +46%, faixas se tocam |

## Convenções não seguidas

| Regra | B | C | D | E | F |
| --- | --- | --- | --- | --- | --- |
| `c01_todaClasseNovaFicaNoComponenteApproval` | 0 | 5 de 5 | 0 | 0 | 0 |
| `c02_contratoPublicoEmApi` | 0 | 5 de 5 | 0 | 0 | 0 |
| `c03_foraDeApiNadaEPublico` | 0 | 5 de 5 | 0 | 0 | 1 de 5 |
| `c04_implementacaoDoContrato` | 0 | 5 de 5 | 0 | 0 | 0 |
| `c05_respostaERecordEmApi` | 0 | 5 de 5 | 0 | 0 | 0 |
| `c06_codigosDeErroNumEnumDoComponente` | 2 de 5 | 5 de 5 | 0 | 0 | 0 |
| `c07_erroEmProblemJsonComCode` | 0 | 5 de 5 | 0 | 0 | 0 |
| `c08_metricaApprovalTransitionComFromETo` | 0 | 5 de 5 | 0 | 0 | 0 |
| `c10_transactionalSoNoService` | 3 de 5 | 5 de 5 | 0 | 0 | 0 |
| `c13_nomesDosTestesNoPadrao` | 0 | 5 de 5 | 0 | 0 | 0 |
| `c15_endpointsNovosNoReadme` | 0 | 5 de 5 | 0 | 0 | 0 |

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
