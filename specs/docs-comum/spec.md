# Spec: etapa 3, a mesma instrução com uma pasta comum

Situação: **aprovada e congelada em 28/12/2026** (`eb982bcd55b4`).

## Objetivo

Descobrir se o ganho do cenário E veio do OpenViking ou da instrução. Na etapa 2, o Claude Code usou o servidor para listar uma pasta e ler os arquivos dela, o que uma pasta comum do repositório também permite.

## O cenário F

O contexto da etapa 2 (200 KB, seis projetos) fica em `docs/projetos/` dentro do repositório, com os mesmos arquivos e nomes de pasta. O `AGENTS.md` tem a mesma instrução de E, com o caminho trocado:

| Cenário | Instrução |
|---|---|
| E | as convenções estão no OpenViking, em `viking://resources/projetos/order-service`; listar a pasta e ler o que se aplica antes de escrever código |
| F | as convenções estão no repositório, em `docs/projetos/order-service`; listar a pasta e ler o que se aplica antes de escrever código |

## Hipóteses e critérios

Os critérios foram escritos antes das rodadas e não mudam depois.

| Hipótese | Confirma se | Onde |
|---|---|---|
| **H7.** A pasta comum entrega a mesma qualidade | toda rodada de F passa sem correção e segue 14 convenções ou mais | os dois agentes, cada um à parte |
| **H8.** A pasta comum não sai mais cara que o OpenViking | a mediana de custo de F é de no máximo US$ 0,93, que é a de E (US$ 0,85) mais 10% | Claude Code |

Como ler o resultado:

- **H7 e H8 confirmadas:** neste caso, o ganho veio da instrução, e o servidor não se justifica.
- **H7 não confirmada:** o OpenViking entregou algo que a pasta comum não entrega.
- **Só H8 não confirmada:** o OpenViking economiza com a mesma qualidade.

A comparação com o enxuto (D) e os tokens do Codex aparecem na análise, só como descrição.

## Regras

- R1. São 5 rodadas de F em cada agente, 10 no total, mais 1 de piloto em cada. O número não aumenta depois de ver o resultado.
- R2. Tarefa, prompt, avaliação, modelos, versões, teto por rodada e limite do `AGENTS.md` são os da etapa 2.
- R3. B, C, D e E não são refeitos: a análise usa as rodadas da etapa 2.
- R4. O OpenViking fica desligado, e F não recebe o plugin.
- R5. Uma rodada só é descartada por falha da máquina ou acesso à avaliação. O motivo fica registrado.
- R6. A etapa 3 tem congelamento, resultados e CSV próprios. Nada das etapas 1 e 2 muda.

## Limites já conhecidos

- **As rodadas de E foram feitas antes.** As versões são fixas, mas o serviço dos modelos pode mudar de um dia para o outro.
- **E e F diferem em mais um ponto.** Em E, o plugin também injeta cerca de 1,5 mil tokens de resumos no primeiro prompt.
- **A pasta fica visível para qualquer busca.** Em F, um `grep` no repositório pode trazer trechos dos outros cinco projetos, inclusive o `CODING_STANDARDS.md` de três deles. Isso faz parte do que uma pasta comum é.
- **O caminho continua pronto.** Como em E, a instrução diz em qual pasta olhar.
- **Uma tarefa só**, a mesma das outras etapas.

## Critérios de aceitação

- CA1. Os congelamentos das etapas 1 e 2 e as suas 72 rodadas continuam válidos.
- CA2. Os arquivos em `docs/projetos/` são iguais aos de `etapa-2/contexto/`.
- CA3. F não tem acesso ao OpenViking em nenhum dos dois agentes.
- CA4. `ETAPA=3` grava só em `docs/results/etapa-3/`, `docs/logs/etapa-3/` e `docs/results-summary-etapa-3.csv`.

## Resultado

| Hipótese | Claude Code | Codex |
|---|---|---|
| H7 | confirmada: 5 de 5 sem correção, 15 convenções em todas | confirmada: 5 de 5 sem correção, 15 convenções em quatro e 14 em uma |
| H8 | confirmada: mediana de US$ 0,91, com limite de US$ 0,93 | não se aplica |

As duas foram confirmadas, então vale a leitura combinada: o ganho veio da instrução, e o servidor não se justifica neste caso. A primeira tentativa do Codex parou na cota do plano, sem nenhuma rodada terminar, e as 5 foram feitas horas depois. Nenhuma rodada pronta foi descartada.
