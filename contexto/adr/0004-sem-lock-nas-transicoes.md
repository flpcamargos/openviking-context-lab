# ADR 0004: sem lock nas transições

**Situação:** aceita.

**Contexto.** O job e a API gravam a mesma ordem. O job roda na primeira hora do dia, e as decisões acontecem no horário comercial.

**Decisão.** Não usar lock pessimista, `@Version` nem tabela de histórico agora. A regra de transição é conferida no service, dentro da transação.

**Consequências.** Duas decisões simultâneas sobre a mesma ordem podem se sobrepor, e a última vence. Se o volume crescer, esta decisão é revista.
