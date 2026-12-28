# Spec: etapa 2, contexto grande

Situação: **aprovada e congelada em 27/12/2026** (`91db6bfc74e5`). As 40 rodadas terminaram em 28/12/2026. O texto abaixo desta linha é o que foi congelado antes delas, com o resultado no fim.

## Objetivo

Repetir o experimento com um contexto 14,5 vezes maior, em que só 7% serve para a tarefa, e descobrir se a falha do OpenViking no Codex vem da ferramenta ou da falta de iniciativa do agente.

Na etapa 1, o contexto tinha 13,8 KB. Com esse tamanho, carregar tudo é barato, e buscar aos poucos economiza pouco.

## Hipóteses e critérios

Os critérios foram escritos antes das rodadas e não mudam depois. "Faixas separadas" quer dizer que toda rodada de um cenário ficou de um lado de todas as do outro.

| Hipótese | Confirma se | Onde |
|---|---|---|
| **H3.** Com contexto grande, o OpenViking (C) gasta menos que o `AGENTS.md` completo (B), sem perder qualidade | a mediana de custo de C é pelo menos 20% menor, com faixas separadas, **e** a mediana de convenções de C é 14 ou mais | Claude Code |
| **H4.** Uma instrução para consultar o OpenViking (E) resolve a falta de iniciativa | toda rodada de E segue 12 convenções ou mais, com faixa separada da de C | Codex |
| **H5.** O `AGENTS.md` enxuto (D) continua sendo a opção mais barata com a mesma qualidade | a mediana de custo de D é menor que a de C e a de E, com 14 convenções ou mais | Claude Code |
| **H6.** O texto que não serve para a tarefa atrapalha o `AGENTS.md` completo | a mediana de convenções de B cai para 12 ou menos | os dois agentes, cada um à parte |

Se um critério for atendido só em parte, a hipótese conta como não confirmada, e o texto diz qual parte faltou. Se C só falhar no Codex, o relatório diz que o resultado depende do agente.

A H3 tende a se confirmar no custo, porque B carrega cerca de 95 mil tokens em toda chamada. Por isso a comparação que mais interessa para uma decisão é a H5: contra um resumo bem escrito, o OpenViking ainda vale a pena?

## Regras

- R1. Os cenários são B (toda a documentação num `AGENTS.md`), C (a mesma documentação no OpenViking), D (o mesmo `AGENTS.md` enxuto da etapa 1) e E (OpenViking com um `AGENTS.md` curto que manda consultá-lo).
- R2. O cenário A não se repete, porque não depende do tamanho do contexto.
- R3. O contexto é a documentação do order-service mais a de outros cinco projetos públicos do autor, em commits fixos (`scripts/build-context.mjs`).
- R4. Ficam de fora os `AGENTS.md` dos outros projetos, que dariam ordens ao agente avaliado, além de listas de tarefas, rascunhos e traduções.
- R5. A tarefa, o prompt, os testes, as versões e os modelos são os mesmos da etapa 1.
- R6. São 5 rodadas por cenário no Claude Code e 5 no Codex, 40 no total. O número não aumenta depois de ver o resultado.
- R7. Uma rodada só é descartada por falha da máquina, vazamento entre cenários ou acesso à avaliação. O motivo fica registrado.
- R8. O teto por rodada sobe de US$ 2 para US$ 6, porque o da etapa 1 cortaria o cenário B.
- R9. No Codex, `project_doc_max_bytes` sobe para 1 MiB em todos os cenários. O padrão corta o `AGENTS.md` em 32 KiB sem avisar.
- R10. A etapa 2 tem congelamento, resultados e CSV próprios. Nada da etapa 1 muda.

## Limites já conhecidos

- **Regras parecidas entre projetos.** Os outros projetos são do mesmo autor, e parte das convenções coincide com as do order-service. Algumas são opostas: o `kafka-partitioning-lab` pede nomes de teste em inglês. Isso é comum numa empresa, mas favorece ou atrapalha regras específicas.
- **Uma tarefa só.** Continua sendo a mesma aprovação de ordens, que todos acertam. Uma tarefa mais difícil fica para outra etapa.
- **D não escala sozinho.** O resumo enxuto foi escrito para este projeto. Com seis projetos, cada um precisaria do seu, e o custo de manter isso não é medido.
- **E recebe um caminho pronto.** A instrução aponta a pasta do order-service. Ela representa um uso bem configurado, e não o padrão do plugin.
- **B no padrão do Codex seria pior.** Sem a R9, o Codex receberia só o começo do arquivo.

## Critérios de aceitação

- CA1. O `congelado.json` da etapa 1 e as suas 32 rodadas continuam válidos.
- CA2. `ETAPA=2` grava só em `docs/results/etapa-2/`, `docs/logs/etapa-2/` e `docs/results-summary-etapa-2.csv`.
- CA3. Os dois agentes recebem o `AGENTS.md` de B até o fim.
- CA4. No servidor do OpenViking só existe o contexto da etapa em uso.
- CA5. Só C e E têm acesso ao OpenViking.

## Fora de escopo

- Memória entre sessões e captura automática.
- Outros modelos para indexar o contexto.

## Resultado

| Hipótese | Resultado | Medido |
|---|---|---|
| H3 | confirmada | custo de C 55% menor que o de B, faixas separadas, mediana de 15 convenções |
| H4 | confirmada | 15 convenções em toda rodada de E, 4 em toda rodada de C |
| H5 | confirmada | US$ 0,71 em D, contra 0,88 em C e 0,85 em E, com 15 convenções |
| H6 | não confirmada | mediana de B em 15 no Claude Code e 14 no Codex |

Nenhuma rodada foi descartada.
