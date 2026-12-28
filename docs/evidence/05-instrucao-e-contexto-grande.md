# A instrução fez o Codex abrir o contexto

**O que aconteceu:** na etapa 2, com 200 KB de documentação de seis projetos, o Codex sem instrução (C) não fez nenhuma chamada ao OpenViking nas cinco rodadas e seguiu 4 das 15 convenções. Com um `AGENTS.md` curto mandando consultar o servidor (E), ele fez de 2 a 4 chamadas em todas as rodadas e seguiu as 15.

| Codex | C: OpenViking | E: OpenViking + instrução |
|---|---|---|
| Passou de primeira | 0 de 5 | 5 de 5 |
| Sucesso no fim | 4 de 5 | 5 de 5 |
| Convenções (de 15) | 4 em todas | 15 em todas |
| Tokens injetados pelo plugin no primeiro prompt | 1.526 | 1.526 |
| Chamadas ao OpenViking por rodada | 0 | 2 a 4 |

O plugin injetou a mesma quantidade nos dois cenários, então a diferença veio do que o agente foi buscar. A [instrução](../../etapa-2/agents-openviking.md) diz três coisas: que as convenções estão fora do repositório, em qual pasta do servidor, e que é para ler antes de escrever código.

## O Claude Code não precisou dela

Sem instrução, o Claude Code listou a pasta `order-service` no servidor e leu os 14 arquivos dela, sem abrir nada dos outros cinco projetos. Com a instrução, fez o mesmo. O custo e as convenções ficaram na mesma faixa.

Isso também explica a economia em relação ao `AGENTS.md` completo. O agente continuou lendo tudo do projeto certo, como na [etapa 1](01-openviking-leu-quase-tudo.md). O que ele deixou de carregar foi a documentação dos outros projetos.

## Como C falhou no Codex

- As cinco primeiras entregas mudaram o construtor do `ServiceOrderService`, e o teste existente deixou de compilar, como no cenário A da etapa 1. Avaliadas sem esse teste, as cinco passam em 18 de 18, com 4 de 15 convenções.
- Em C-1, a aplicação não subiu depois das duas correções: a classe ficou com dois construtores, e nenhum marcado para o Spring. É a única das 72 rodadas principais das etapas 1 e 2 que terminou sem sucesso. C-4 teve o mesmo erro na primeira correção e resolveu na segunda.

## O que isso não prova

- A instrução já trazia o caminho da pasta. Uma frase genérica, sem o caminho, não foi testada.
- A mesma instrução apontando para arquivos comuns, numa pasta `docs/`, foi testada depois, na etapa 3 ([evidência 06](06-pasta-comum-no-lugar-do-servidor.md)).
