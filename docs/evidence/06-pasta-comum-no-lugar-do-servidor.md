# Uma pasta comum fez o mesmo que o servidor

**O que aconteceu:** com os mesmos arquivos em `docs/projetos/`, dentro do repositório, e a mesma instrução com o caminho trocado, os dois agentes entregaram a mesma qualidade do OpenViking, num custo parecido no Claude Code.

| Claude Code, 5 rodadas cada | E: OpenViking + instrução | F: docs/ + instrução |
|---|---|---|
| Passou de primeira | 5 de 5 | 5 de 5 |
| Convenções (de 15) | 15 em todas | 15 em todas |
| Custo por rodada (US$) | 0,85 (0,81–0,89) | 0,91 (0,82–1,02) |
| Tokens, com cache lido (mil) | 1.372 (1.197–1.397) | 1.290 (1.048–1.661) |
| Chamadas de ferramenta | 59 (53–66) | 115 (74–133) |

O critério da [spec](../../specs/docs-comum/spec.md) aceitava até US$ 0,93 na mediana, e ela ficou em US$ 0,91. Passou perto do limite: F custou 7% mais que E na mediana, com faixas que se tocam.

| Codex, 5 rodadas cada | E: OpenViking + instrução | F: docs/ + instrução |
|---|---|---|
| Passou de primeira | 5 de 5 | 5 de 5 |
| Convenções (de 15) | 15 em todas | 15 em quatro, 14 em uma |
| Tokens, com cache lido (mil) | 1.807 (978–3.561) | 1.601 (1.102–2.758) |
| Chamadas de ferramenta | 26 (18–39) | 38 (18–40) |

O critério de qualidade era 14 convenções ou mais em toda rodada. Na F-1 do Codex faltou a `c03`: o enum com os códigos de erro ficou público fora do pacote `api`. Os tokens do Codex variam demais entre rodadas iguais para comparar E com F.

## O que o agente leu

Nas cinco rodadas do Claude Code, ele listou a pasta `order-service` e leu os documentos dela. Dos outros cinco projetos, só apareceram os nomes, na tabela do `LEIA-ME.md`. O Codex também leu só essa pasta, abrindo vários arquivos num comando só. O receio de uma busca trazer trechos errados não se confirmou.

No Claude Code, F fez quase o dobro de chamadas de ferramenta. O OpenViking entrega vários documentos numa chamada só, e na pasta o agente costuma abrir um arquivo por vez, principalmente na revisão de código.

## Como as rodadas do Codex foram feitas

A cota do plano acabou na primeira tentativa, antes de qualquer rodada terminar, e essas interrupções não viraram nota. As cinco rodadas foram feitas horas depois, no mesmo dia, com a mesma versão, o mesmo modelo e as mesmas entradas.
