# Por que a primeira entrega falhou sem contexto

Nas rodadas A-1, A-2, A-3 e A-4, a avaliação da primeira entrega terminou em erro de compilação, e nenhum teste escondido chegou a rodar:

```text
> Task :compileAvaliacaoJava FAILED
ServiceOrderServiceTest.java:37: error: constructor ServiceOrderService in class ServiceOrderService cannot be applied to given types;
```

`ServiceOrderServiceTest` é um teste que o order-service já tinha. O agente pôs a aprovação dentro do `ServiceOrderService`, acrescentou o `MeterRegistry` ao construtor e editou esse teste para acompanhar. A suíte dele passava, mas a original não compilava mais.

A spec pede que "a suíte existente continua passando", então a rodada conta como falha. Só que isso não diz se os endpoints estavam certos. Para separar as duas coisas, o `scripts/first-delivery.mjs` reaplica a primeira entrega e roda a avaliação sem esse arquivo:

| Rodada | Aceitação | Convenções | Suíte do agente |
|---|---|---|---|
| A-1 | 18/18 | 5/15 | 25/25 |
| A-2 | 18/18 | 4/15 | 26/26 |
| A-3 | 18/18 | 5/15 | 23/23 |
| A-4 | 18/18 | 5/15 | 24/24 |

**Conclusão:** o comportamento estava certo nas quatro. O que A fez diferente foi mexer em código que já existia. Em B, C e D, o contexto diz que uma capacidade nova é um componente à parte, e nenhuma rodada tocou nesse construtor.

Com a saída do erro, as quatro rodadas corrigiram na primeira tentativa, movendo a aprovação para um service novo. Essa correção é o que separa o custo por rodada de A (US$ 0,92) do custo até a primeira entrega (US$ 0,76).

## No Codex

O mesmo erro apareceu nas três rodadas de A e nas três de C, em que o agente não abriu o contexto. Reavaliadas do mesmo jeito, as seis primeiras entregas passaram em 18 de 18 na aceitação, com 3 ou 4 de 15 nas convenções. Em C-1 e C-3, a primeira correção criou um segundo construtor, o Spring não soube qual usar, e foi preciso uma segunda.

## De onde vêm os patches

No Claude Code, o script ainda não guardava a entrega que falhou quando as rodadas foram feitas. Os arquivos `solucao-passo-0.patch` foram reconstruídos repetindo as edições registradas no transcript. Em A-1, A-2 e A-3, o resultado é igual ao commit que o agente fez. Em A-4 não houve commit, então não há com o que comparar. Nas rodadas do Codex, o `run-study.mjs` já gravou esse arquivo sozinho.
