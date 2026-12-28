<!-- Gerado por scripts/analyze.mjs: não edite à mão -->
# Claude Code: 20 rodadas, claude-sonnet-5-6, versão 2.1.358

## Resultado por cenário

Mediana, com o mínimo e o máximo entre parênteses.

|  | B: AGENTS.md completo | C: OpenViking | D: AGENTS.md enxuto | E: OpenViking + instrução |
| --- | --- | --- | --- | --- |
| Rodadas com sucesso | 5 de 5 | 5 de 5 | 5 de 5 | 5 de 5 |
| Sucesso sem correção | 5 de 5 | 5 de 5 | 5 de 5 | 5 de 5 |
| Custo por rodada (US$) | 1,95 (1,73–2,11) | 0,88 (0,87–0,91) | 0,71 (0,59–0,79) | 0,85 (0,81–0,89) |
| Custo até a primeira entrega (US$) | 1,95 (1,73–2,11) | 0,88 (0,87–0,91) | 0,71 (0,59–0,79) | 0,85 (0,81–0,89) |
| Tokens, com cache lido (mil) | 3.427 (3.205–4.321) | 1.410 (1.368–1.589) | 1.157 (884–1.425) | 1.372 (1.197–1.397) |
| Tokens até a primeira entrega (mil) | 3.427 (3.205–4.321) | 1.410 (1.368–1.589) | 1.157 (884–1.425) | 1.372 (1.197–1.397) |
| Tokens sem o cache lido (mil) | 425,0 (395,5–469,8) | 169,3 (164,9–171,7) | 132,8 (114,1–137,9) | 161,4 (156,8–172,0) |
| Tokens de saída (mil) | 31,3 (29,9–39,0) | 30,3 (27,6–32,3) | 26,3 (21,6–30,0) | 30,3 (25,5–31,8) |
| Chamadas de ferramenta | 76 (58–96) | 64 (62–79) | 68 (51–80) | 59 (53–66) |
| Execuções de teste que falharam | 4 (1–5) | 3 (0–4) | 2 (1–4) | 2 (1–3) |
| Convenções seguidas (de 15) | 15 (14–15) | 15 (14–15) | 15 (15–15) | 15 (15–15) |
| Tempo da sessão (s) | 204 (193–258) | 207 (176–218) | 177 (144–210) | 191 (167–206) |

## Diferença entre cenários

Diferença entre as medianas. "Faixas separadas" quer dizer que toda rodada de um cenário ficou acima (ou abaixo) de todas as do outro; "faixas se tocam", que há rodadas dos dois na mesma região, e a diferença pode ser só variação entre repetições.

|  | C sobre B | D sobre B | E sobre B | E sobre C | E sobre D |
| --- | --- | --- | --- | --- | --- |
| Custo por rodada (US$) | −55%, faixas separadas | −63%, faixas separadas | −57%, faixas separadas | −4%, faixas se tocam | +19%, faixas separadas |
| Custo até a primeira entrega (US$) | −55%, faixas separadas | −63%, faixas separadas | −57%, faixas separadas | −4%, faixas se tocam | +19%, faixas separadas |
| Tokens, com cache lido (mil) | −59%, faixas separadas | −66%, faixas separadas | −60%, faixas separadas | −3%, faixas se tocam | +19%, faixas se tocam |
| Tokens até a primeira entrega (mil) | −59%, faixas separadas | −66%, faixas separadas | −60%, faixas separadas | −3%, faixas se tocam | +19%, faixas se tocam |
| Tokens sem o cache lido (mil) | −60%, faixas separadas | −69%, faixas separadas | −62%, faixas separadas | −5%, faixas se tocam | +22%, faixas separadas |
| Tokens de saída (mil) | −3%, faixas se tocam | −16%, faixas se tocam | −3%, faixas se tocam | −0%, faixas se tocam | +15%, faixas se tocam |
| Chamadas de ferramenta | −16%, faixas se tocam | −11%, faixas se tocam | −22%, faixas se tocam | −8%, faixas se tocam | −13%, faixas se tocam |

## Convenções não seguidas

| Regra | B | C | D | E |
| --- | --- | --- | --- | --- |
| `c13_nomesDosTestesNoPadrao` | 1 de 5 | 1 de 5 | 0 | 0 |

## O que o OpenViking entregou (cenários C e E)

| Rodada | Prompts | Tokens injetados pelo hook | Chamadas às ferramentas do OpenViking |
| --- | --- | --- | --- |
| C-1 | 1 | 1583 | 5 |
| C-2 | 1 | 1583 | 4 |
| C-3 | 1 | 1583 | 5 |
| C-4 | 1 | 1583 | 3 |
| C-5 | 1 | 1583 | 3 |
| E-1 | 1 | 1583 | 6 |
| E-2 | 1 | 1583 | 4 |
| E-3 | 1 | 1583 | 4 |
| E-4 | 1 | 1583 | 4 |
| E-5 | 1 | 1583 | 4 |
