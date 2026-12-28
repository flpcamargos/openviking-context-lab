# Spec: experimento de contexto

## Objetivo

Comparar quatro formas de entregar o contexto de um projeto a um agente de código, na mesma tarefa, e medir custo, correção e aderência às convenções.

## Hipóteses

- H1: o `AGENTS.md` completo (B) gasta mais tokens que não ter contexto (A), sem melhorar claramente a taxa de acerto.
- H2: o OpenViking (C) gasta menos tokens que B, com acerto igual ou melhor.
- H0: não há diferença além da variação entre repetições.

## Regras

- R1. Os cenários são A (sem contexto), B (`contexto/` inteiro num `AGENTS.md`), C (`contexto/` no OpenViking, sem `AGENTS.md`) e D (`AGENTS.md` enxuto).
- R2. O commit do projeto, a spec da tarefa, o prompt, o modelo, as skills e as permissões são iguais em todos os cenários.
- R3. Em C, o plugin só recupera contexto. A captura automática fica desligada.
- R4. Cada rodada usa uma pasta nova, fora deste repositório.
- R5. A ordem das rodadas é sorteada com semente fixa e intercala os cenários.
- R6. As entradas são congeladas antes das rodadas principais. Uma rodada feita com outras entradas é recusada.
- R7. O piloto (1 rodada por cenário) não conta para o resultado.
- R8. São 5 rodadas por cenário com o Claude Code e 3 com o Codex.
- R9. Uma entrega que falha na aceitação ou na regressão recebe uma mensagem fixa com a saída dos testes, até 2 vezes. Falhas de convenção não são informadas ao agente.
- R10. Cada rodada tem um teto de US$ 2.
- R11. Se o limite de uso do plano acabar, o script para, e o mesmo comando continua depois.

## Medidas

- Tokens e custo do agente, com o cache lido separado.
- Tokens do OpenViking: indexação à parte e recuperação por prompt.
- Aceitação e regressão, com testes que o agente não vê.
- Convenções seguidas, de 15.
- Retrabalho: correções, execuções de teste que falharam e chamadas de ferramenta.
- Tempo, só como informação.

## Critérios de aceitação

- CA1. A avaliação dá 0 de 18 ao projeto sem a mudança, 18 de 18 e 15 de 15 à solução de referência, e 18 de 18 e 0 de 15 à solução que ignora as convenções.
- CA2. Repetir qualquer comando não refaz nem altera o que já está pronto.
- CA3. A análise mostra todas as rodadas num gráfico de pontos, com a mediana, e o sucesso como "x de 5".
- CA4. As diferenças aparecem em porcentagem, dizendo se as faixas dos cenários se tocam. Nada de significância estatística.
- CA5. O repositório tem o script, a spec, o contexto, os testes e o CSV com todas as rodadas.

## Casos de erro

- Falha do Gradle ou da máquina: interrompe a execução e não conta contra o agente.
- Agente que abre a pasta da avaliação: a rodada fica marcada em `saw_evaluation`.

## Fora de escopo

- Memória entre sessões e contexto dividido entre pessoas ou projetos.
- Comparar modelos ou agentes entre si.
