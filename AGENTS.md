# AGENTS.md

Este projeto usa Spec-Driven Development (SDD): a spec aprovada é a fonte da verdade e nenhum comportamento muda sem ela.

## Antes de começar

Ler, nesta ordem:

1. `CODING_STANDARDS.md`: stack, organização, nomes e boas práticas.
2. `specs/<feature>/spec.md` e `specs/<feature>/tasks.md` da feature em andamento.
3. `README.md` e `docs/`, somente quando precisar de mais contexto.

## Regras do experimento

- **Não alterar as entradas congeladas:** `contexto/`, `cenarios/`, `avaliacao/`, `openviking/`, `docs/specs/`, `etapa-2/` e `etapa-3/` (depois de congeladas), e `PINS`, `CLAUDE` e `MAX_CORRECTIONS` em `scripts/lib/config.mjs`. Qualquer mudança invalida as rodadas prontas.
- Não editar à mão nada em `docs/results/` nem o `docs/results-summary.csv`: eles são gerados pelos scripts.
- Rodadas gastam a cota de quem executa. Usar `--dry-run` antes, e só rodar com autorização explícita.
- As pastas de trabalho das rodadas ficam fora deste repositório, para o agente avaliado não ler este arquivo.
- Uma falha da máquina ou do Gradle interrompe a execução. Ela nunca vira nota do agente.
- O texto da análise só descreve o que foi medido, sem falar em significância estatística.

## Regras gerais

- Não implementar sem critérios de aceitação claros. Se faltarem, parar e pedir ajuste na spec.
- Fazer a menor mudança que resolve o problema.
- Todo bug corrigido ganha um teste de regressão que falhava antes da correção.
- Não fazer commit, push ou merge sem autorização explícita.
- Não afirmar que os testes passaram sem executá-los.

## Comandos

```bash
node --test scripts/test/*.test.mjs                      # testes dos scripts
node scripts/validate-evaluation.mjs                     # testes da avaliação (~1 min)
node scripts/run-study.mjs --phase principal --dry-run   # o que falta rodar
node scripts/analyze.mjs                                 # refaz a análise
```

## Pronto quando

- Os critérios de aceitação da spec estão atendidos e cobertos por teste.
- Os testes dos scripts e a validação da avaliação passam.
- O `--dry-run` continua mostrando as rodadas prontas, sem erro de impressão digital.
- O `README.md`, o `README.en.md` e o `docs/README.md` têm os mesmos números da análise.
