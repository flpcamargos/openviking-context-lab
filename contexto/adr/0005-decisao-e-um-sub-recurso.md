# ADR 0005: a decisão é um sub-recurso

**Situação:** aceita.

**Contexto.** Um `PATCH` com o status no corpo deixaria o cliente escolher qualquer status e levaria a regra de transição para fora do serviço.

**Decisão.** Cada decisão é um `POST` num sub-recurso da ordem, sem corpo. O status resultante é escolhido pelo serviço.

**Consequências.** Não existe endpoint genérico de mudança de status.
