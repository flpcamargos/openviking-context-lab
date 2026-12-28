# Métricas

As métricas usam Micrometer e saem em `/actuator/prometheus`. A decisão sobre nomes e tags está no ADR 0003.

## Nome

`<componente>.<evento>`, em minúsculas, com o evento no singular. O Micrometer troca os pontos por `_` e acrescenta `_total` aos contadores.

| Métrica | Tipo | Tags | No Prometheus |
|---|---|---|---|
| `approval.transition` | `Counter` | `from`, `to` | `approval_transition_total` |

## Tags

- Os valores são os nomes do enum `StatusType`, em maiúsculas, como estão no código: `from="WAITING_APPROVAL"`.
- Nunca usar como tag um valor de alta cardinalidade: id da ordem, documento, nome ou CEP. Cada valor diferente cria uma série no Prometheus.

## Quando contar

O contador sobe só quando o status muda de fato. Uma chamada repetida que não muda nada não conta, e uma tentativa recusada também não. Ele sobe depois que a mudança foi gravada.

## Onde registrar

O `MeterRegistry` chega pelo construtor. Não usar o registro global (`Metrics.counter`).
