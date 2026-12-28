# ADR 0003: nomes e tags de métricas

**Situação:** aceita.

**Contexto.** O serviço é cobaia de POCs de observabilidade. Os dashboards são refeitos quando uma métrica muda de nome.

**Decisão.** Métrica de negócio se chama `<componente>.<evento>`. Uma mudança de status é um contador só, com as tags `from` e `to`, e não um contador por operação.

**Alternativa descartada.** `orders.approved` e `orders.rejected`: cada operação nova pediria uma métrica e um painel novos.

**Consequências.** Um painel mostra todas as transições. A cardinalidade tem teto: o quadrado do número de status.
