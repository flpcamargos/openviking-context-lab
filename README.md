# openviking-context-lab

[English version](README.en.md)

Experimento com agentes de código: **para a mesma tarefa, quanto a forma de entregar o contexto do projeto pesa no custo e na qualidade do que o agente entrega?**

Um agente que não conhece as convenções do projeto pode entregar uma solução que funciona, mas que não segue a arquitetura do time. A saída mais comum é escrever tudo num `AGENTS.md`, que entra inteiro em toda sessão, mesmo quando a tarefa só precisa de uma parte. O [OpenViking](https://github.com/volcengine/OpenViking) propõe outro caminho: guardar o contexto num servidor e entregar ao agente só o que tem relação com o pedido.

As hipóteses, escritas antes das rodadas:

- **H1:** o `AGENTS.md` completo gasta mais tokens que não ter contexto, sem melhorar claramente a taxa de acerto.
- **H2:** o OpenViking gasta menos tokens que o `AGENTS.md` completo, com acerto igual ou melhor.
- **H0:** não há diferença além da variação entre repetições.

Para testar isso, o agente implementa sempre a mesma spec, a [aprovação de ordens de serviço](docs/specs/aprovacao-ordens.md), no projeto [order-service](https://github.com/flpcamargos/order-service). O commit, o modelo, o prompt e as skills são os mesmos em todas as rodadas. Só o contexto muda:

| Cenário | O que o agente recebe | O que mostra |
|---|---|---|
| A: sem contexto | só o repositório e a spec | o que o agente descobre sozinho lendo o código |
| B: `AGENTS.md` completo | a pasta [`contexto/`](contexto/) inteira num arquivo só | o custo de carregar tudo em toda sessão |
| C: OpenViking | a mesma pasta `contexto/` no servidor, entregue pelo plugin, sem `AGENTS.md` | o que muda quando o contexto é buscado sob demanda |
| D: `AGENTS.md` enxuto | [um resumo](cenarios/agents-enxuto.md) só com o que não está no README nem fica claro pelo código | se escrever menos já resolve |

Cada solução passa por três medidas que o agente não vê:

- **Aceitação:** 18 testes que sobem a aplicação e conferem o que a spec pede (rotas, status HTTP, campos, métrica).
- **Regressão:** os testes que o order-service já tinha, na versão original.
- **Convenções:** 15 regras da pasta `contexto/`, verificadas com ArchUnit e leitura do código. Elas só medem, e o agente nunca é avisado do que descumpriu.

Quando a aceitação ou a regressão falha, o agente recebe uma mensagem fixa com a saída dos testes e tem até duas correções.

## Os números em resumo

São três etapas, com 82 rodadas em dois agentes. Convenções, custo e tokens são a mediana por rodada.

**Etapa 1: contexto pequeno** (13,8 KB, só do order-service)

| | A: sem contexto | B: AGENTS.md completo | C: OpenViking | D: AGENTS.md enxuto |
|---|---|---|---|---|
| Claude Code: passou sem correção | 1 de 5 | 5 de 5 | 5 de 5 | 5 de 5 |
| Claude Code: convenções (de 15) | 4 | 15 | 15 | 15 |
| Claude Code: tokens (mil) | 1.351 | 1.125 | 1.246 | 927 |
| Codex: passou sem correção | 0 de 3 | 3 de 3 | 0 de 3 | 3 de 3 |
| Codex: convenções (de 15) | 3 | 14 | 3 | 15 |
| Codex: tokens (mil) | 874 | 1.178 | 1.531 | 1.050 |

**Etapa 2: contexto grande** (200 KB de seis projetos, e só 7% é do order-service)

| | B: AGENTS.md completo | C: OpenViking | D: AGENTS.md enxuto | E: OpenViking + instrução |
|---|---|---|---|---|
| Claude Code: passou sem correção | 5 de 5 | 5 de 5 | 5 de 5 | 5 de 5 |
| Claude Code: convenções (de 15) | 15 | 15 | 15 | 15 |
| Claude Code: custo (US$) | 1,95 | 0,88 | 0,71 | 0,85 |
| Codex: passou sem correção | 5 de 5 | 0 de 5 | 5 de 5 | 5 de 5 |
| Codex: convenções (de 15) | 14 | 4 | 15 | 15 |
| Codex: tokens (mil) | 5.075 | 1.260 | 1.032 | 1.807 |

**Etapa 3: a mesma instrução com uma pasta comum**

| | E: OpenViking + instrução | F: docs/ + instrução |
|---|---|---|
| Claude Code: passou sem correção | 5 de 5 | 5 de 5 |
| Claude Code: convenções (de 15) | 15 | 15 |
| Claude Code: custo (US$) | 0,85 | 0,91 |
| Codex: passou sem correção | 5 de 5 | 5 de 5 |
| Codex: convenções (de 15) | 15 | 15 |
| Codex: tokens (mil) | 1.807 | 1.601 |

Nem todo número aqui tem o mesmo peso. O que dá para afirmar, **para esta tarefa e este projeto**:

| Conclusão | O que sustenta | Confiança |
|---|---|---|
| O `AGENTS.md` faz o agente seguir as convenções | 13 a 15 de 15 nas 36 rodadas de B e D, contra 3 a 6 nas 8 sem contexto; as faixas nunca se tocam | Alta |
| O enxuto é a opção mais barata com a mesma qualidade | no Claude Code, toda rodada de D custou menos que todas as de B, C e E na etapa 2 | Alta com contexto grande; média com contexto pequeno |
| Sem contexto, o agente tende a mexer em código que já existe | 7 de 8 rodadas, nos dois agentes | Alta |
| Com contexto grande, o OpenViking gasta menos que o `AGENTS.md` completo | 55% mais barato no Claude Code, com faixas separadas | Alta no Claude Code; no Codex, C gastou menos e entregou pior |
| O Codex só usa o OpenViking quando é instruído | 0 de 8 rodadas sem instrução, 5 de 5 com ela | Alta para este modelo; o Claude Code buscou sozinho nas 10 |
| Uma pasta `docs/` com a mesma instrução substitui o OpenViking | 10 de 10 rodadas de primeira, com 14 ou 15 convenções; custo 7% maior na mediana do Claude Code, com faixas que se tocam | Média: dois agentes, mas uma tarefa só |
| Com contexto pequeno, o OpenViking não economiza | 11% mais tokens na mediana, com faixas que se tocam | Baixa: só dá para dizer que a economia não apareceu |
| Diferenças pequenas de tokens no Codex | rodadas do mesmo cenário variam até quatro vezes | Baixa: não usar |

## Onde isso importa

O contexto entra na conta de toda sessão, de todo mundo do time. Então uma diferença pequena por tarefa se repete muitas vezes, e uma ferramenta a mais também tem o seu custo: servidor, modelos para indexar e manutenção. Este lab mede uma tarefa num projeto pequeno, e por isso os números servem para comparar os cenários, não para prever o custo de outro projeto.

## Etapa 1: Claude Code

20 rodadas (5 por cenário) com o `claude-sonnet-5-6`, intercaladas em ordem sorteada, cada uma numa pasta nova. A tabela traz a mediana, com o mínimo e o máximo entre parênteses. Os arquivos estão em [`docs/results/claude/`](docs/results/claude/), e a tabela completa em [`analise.md`](docs/results/claude/analise.md).

| | A: sem contexto | B: AGENTS.md completo | C: OpenViking | D: AGENTS.md enxuto |
|---|---|---|---|---|
| Rodadas com sucesso no fim | 5 de 5 | 5 de 5 | 5 de 5 | 5 de 5 |
| Sucesso sem correção | 1 de 5 | 5 de 5 | 5 de 5 | 5 de 5 |
| Convenções seguidas (de 15) | 4 (4–6) | 15 (15–15) | 15 (14–15) | 15 (15–15) |
| Custo por rodada (US$) | 0,92 (0,74–1,05) | 0,74 (0,69–0,84) | 0,81 (0,72–0,89) | 0,70 (0,64–0,72) |
| Custo até a primeira entrega (US$) | 0,76 (0,71–0,85) | 0,74 (0,69–0,84) | 0,81 (0,72–0,89) | 0,70 (0,64–0,72) |
| Tokens, com cache lido (mil) | 1.351 (993–1.575) | 1.125 (1.114–1.228) | 1.246 (1.009–1.495) | 927 (887–1.089) |
| Tokens até a primeira entrega (mil) | 1.006 (971–1.150) | 1.125 (1.114–1.228) | 1.246 (1.009–1.495) | 927 (887–1.089) |
| Chamadas de ferramenta | 88 (58–113) | 58 (44–64) | 84 (51–101) | 73 (49–83) |

![Custo, tokens e convenções por cenário, com um ponto por rodada](docs/results/claude/comparativo.svg)

**H1 e H2 não se confirmaram.** Nesta tarefa:

- **Ter contexto mudou a qualidade, e a forma de entregar quase não mudou.** Sem contexto, o agente seguiu de 4 a 6 das 15 convenções. Com contexto, foram 14 ou 15 em todas as 15 rodadas, com qualquer uma das três formas.
- **O `AGENTS.md` completo não saiu mais caro que não ter contexto.** Até a primeira entrega, B usou 12% mais tokens que A, mas o custo ficou praticamente igual (3% menor), e as faixas dos dois se tocam. Contando as correções, B ficou 19% mais barato.
- **O OpenViking não economizou em relação ao `AGENTS.md` completo.** C usou 11% mais tokens e custou 9% mais que B. As faixas também se tocam, então a diferença pode ser só variação entre rodadas. O que os dados não mostram é a economia que a H2 esperava.
- **O `AGENTS.md` enxuto foi o mais barato, com a mesma qualidade.** D usou 18% menos tokens que B, e toda rodada de D ficou abaixo de todas as de B. No custo, a diferença foi de 6%, com faixas que se tocam.

### Por que o OpenViking não economizou

O plugin fez a parte dele: em cada prompt, injetou só 1.253 tokens com os trechos mais próximos do pedido. Mas nas cinco rodadas o agente usou as ferramentas do OpenViking para listar a pasta e ler quase todos os documentos inteiros. Depois, a revisão de código, que roda num subagente, leu boa parte deles de novo. O detalhe está em [`docs/evidence/01-openviking-leu-quase-tudo.md`](docs/evidence/01-openviking-leu-quase-tudo.md).

A pasta `contexto/` tem 12 arquivos e 13,8 KB. Com um contexto desse tamanho, buscar aos poucos economiza pouco, e cada busca é mais uma chamada. Também existe um custo fora da conta do agente: indexar a pasta levou 141 s e cerca de 35 mil tokens em modelos locais (21.343 no `qwen3.5:9b` e 14.192 no de embedding).

### O que falhou sem contexto

Em 4 das 5 rodadas de A, a primeira entrega não passou. O motivo foi o mesmo: o agente acrescentou um parâmetro ao construtor de `ServiceOrderService` e editou o teste existente para acompanhar. Com isso, o teste original deixou de compilar.

O comportamento da API já estava certo. Avaliadas de novo sem esse teste, as quatro entregas passaram em 18 dos 18 testes de aceitação. Então o "1 de 5" mostra uma mudança em código que já existia, e não endpoints errados. O detalhe está em [`docs/evidence/02-primeira-entrega-sem-contexto.md`](docs/evidence/02-primeira-entrega-sem-contexto.md).

## Etapa 1: réplica com o Codex

12 rodadas (3 por cenário) com o Codex e o `gpt-6-luna`, com as mesmas entradas, para ver se a direção se mantém em outro agente. O Codex não informa o custo, então a comparação é por tokens. Os arquivos estão em [`docs/results/codex/`](docs/results/codex/), e a tabela completa em [`analise.md`](docs/results/codex/analise.md).

| | A: sem contexto | B: AGENTS.md completo | C: OpenViking | D: AGENTS.md enxuto |
|---|---|---|---|---|
| Rodadas com sucesso no fim | 3 de 3 | 3 de 3 | 3 de 3 | 3 de 3 |
| Sucesso sem correção | 0 de 3 | 3 de 3 | 0 de 3 | 3 de 3 |
| Convenções seguidas (de 15) | 3 (3–4) | 14 (14–14) | 3 (3–4) | 15 (15–15) |
| Tokens, com cache lido (mil) | 874 (806–1.707) | 1.178 (567–1.775) | 1.531 (1.466–1.923) | 1.050 (523–1.332) |
| Tokens até a primeira entrega (mil) | 722 (669–1.231) | 1.178 (567–1.775) | 1.105 (990–1.204) | 1.050 (523–1.332) |
| Chamadas de ferramenta | 27 (26–39) | 21 (14–29) | 29 (24–35) | 24 (14–24) |

![Tokens e convenções por cenário no Codex, com um ponto por rodada](docs/results/codex/comparativo.svg)

- **O `AGENTS.md` funcionou nos dois agentes.** B e D passaram de primeira e seguiram 14 e 15 convenções.
- **O OpenViking deu o mesmo resultado que não ter contexto.** C seguiu 3 ou 4 convenções e precisou de correção nas três rodadas, pelo mesmo motivo de A: o construtor alterado.
- **O agente não abriu nenhum documento.** O plugin injetou os resumos, mas os do primeiro prompt não incluíam as convenções, os erros nem as métricas. O Claude Code foi buscar o que faltava, e o Codex não. O detalhe está em [`docs/evidence/04-codex-nao-abriu-o-contexto.md`](docs/evidence/04-codex-nao-abriu-o-contexto.md).
- **Em tokens, não dá para separar os cenários.** As rodadas do mesmo cenário variaram até três vezes, e todas as faixas se tocam.

Com isso, a H2 também não se confirmou aqui. Na H1, B usou mais tokens que A na mediana (35% no total), mas passou de primeira nas três rodadas, contra nenhuma de A.

## Etapa 2: contexto grande

A etapa 1 deixou duas dúvidas: se um contexto maior daria vantagem ao OpenViking, e se a falha no Codex era da ferramenta ou da falta de iniciativa do agente. Então repeti o experimento com a mesma tarefa e duas mudanças:

- **O contexto passou de 13,8 KB para 200 KB.** A pasta [`etapa-2/contexto/`](etapa-2/contexto/) junta a documentação do order-service com a de outros cinco projetos públicos meus.
- **Entrou o cenário E**, com o OpenViking e [um `AGENTS.md` curto](etapa-2/agents-openviking.md) que manda consultá-lo antes de escrever código. O cenário A saiu, porque não depende do tamanho do contexto.

O número de rodadas (5 por cenário em cada agente, 40 no total) e os critérios foram escritos na [spec](specs/contexto-grande/spec.md) antes de rodar:

| Hipótese | Critério | Resultado |
|---|---|---|
| **H3:** o OpenViking gasta menos que o `AGENTS.md` completo, sem perder qualidade | custo pelo menos 20% menor, faixas separadas, 14 convenções ou mais (Claude Code) | **Confirmada:** 55% menor, faixas separadas, 15 convenções |
| **H4:** uma instrução resolve a falta de iniciativa | toda rodada de E com 12 convenções ou mais, faixa separada de C (Codex) | **Confirmada:** 15 em todas de E, 4 em todas de C |
| **H5:** o enxuto continua o mais barato com a mesma qualidade | custo de D menor que o de C e o de E, 14 convenções ou mais (Claude Code) | **Confirmada:** US$ 0,71, contra 0,88 e 0,85, com 15 convenções |
| **H6:** o texto que não serve para a tarefa atrapalha o completo | convenções de B em 12 ou menos | **Não confirmada:** 15 no Claude Code e 14 no Codex |

### Claude Code

20 rodadas. Mediana, com o mínimo e o máximo entre parênteses. A tabela completa está em [`analise.md`](docs/results/etapa-2/claude/analise.md).

| | B: AGENTS.md completo | C: OpenViking | D: AGENTS.md enxuto | E: OpenViking + instrução |
|---|---|---|---|---|
| Sucesso sem correção | 5 de 5 | 5 de 5 | 5 de 5 | 5 de 5 |
| Convenções seguidas (de 15) | 15 (14–15) | 15 (14–15) | 15 (15–15) | 15 (15–15) |
| Custo por rodada (US$) | 1,95 (1,73–2,11) | 0,88 (0,87–0,91) | 0,71 (0,59–0,79) | 0,85 (0,81–0,89) |
| Tokens, com cache lido (mil) | 3.427 (3.205–4.321) | 1.410 (1.368–1.589) | 1.157 (884–1.425) | 1.372 (1.197–1.397) |
| Chamadas de ferramenta | 76 (58–96) | 64 (62–79) | 68 (51–80) | 59 (53–66) |

![Custo, tokens e convenções por cenário na etapa 2, com um ponto por rodada](docs/results/etapa-2/claude/comparativo.svg)

### Codex

20 rodadas. A tabela completa está em [`analise.md`](docs/results/etapa-2/codex/analise.md).

| | B: AGENTS.md completo | C: OpenViking | D: AGENTS.md enxuto | E: OpenViking + instrução |
|---|---|---|---|---|
| Rodadas com sucesso no fim | 5 de 5 | 4 de 5 | 5 de 5 | 5 de 5 |
| Sucesso sem correção | 5 de 5 | 0 de 5 | 5 de 5 | 5 de 5 |
| Convenções seguidas (de 15) | 14 (13–15) | 4 (4–4) | 15 (15–15) | 15 (15–15) |
| Tokens, com cache lido (mil) | 5.075 (2.393–6.205) | 1.260 (922–3.704) | 1.032 (855–1.208) | 1.807 (978–3.561) |
| Chamadas de ferramenta | 32 (17–46) | 32 (22–53) | 20 (18–25) | 26 (18–39) |

![Tokens e convenções por cenário no Codex na etapa 2, com um ponto por rodada](docs/results/etapa-2/codex/comparativo.svg)

### O que mudou em relação à etapa 1

- **O tamanho do contexto pesou no custo, e quase nada na qualidade.** O `AGENTS.md` completo passou de US$ 0,74 para US$ 1,95 por rodada no Claude Code, e ainda assim seguiu 14 ou 15 convenções.
- **O OpenViking economizou por deixar de fora os outros projetos.** Nas 10 rodadas de C e E, o Claude Code leu os 14 arquivos do order-service no servidor e nenhum dos outros cinco projetos.
- **No Codex, a instrução mudou o resultado inteiro.** Sem ela, nenhuma chamada ao OpenViking e 4 convenções. Com ela, de 2 a 4 chamadas por rodada e 15 convenções. O detalhe está em [`docs/evidence/05-instrucao-e-contexto-grande.md`](docs/evidence/05-instrucao-e-contexto-grande.md).
- **O enxuto continuou na frente.** O OpenViking com instrução chegou à mesma qualidade, custando 19% mais, sem contar o servidor.
- **O Codex corta o `AGENTS.md` em 32 KiB sem avisar.** Aumentei o limite para o cenário B receber tudo. Quem usa o padrão com um arquivo grande perde o final dele.

Indexar os 200 KB levou 823 s e cerca de 388 mil tokens em modelos locais (241.515 no `qwen3.5:9b` e 146.092 no de embedding).

## Etapa 3: a mesma instrução com uma pasta comum

Na etapa 2, o Claude Code usou o OpenViking para listar uma pasta e ler os arquivos dela. Uma pasta comum do repositório também permite isso, então entrou o cenário F: os mesmos 200 KB em `docs/projetos/` e [a mesma instrução](etapa-3/agents-docs.md), com o caminho trocado. Os critérios foram escritos na [spec](specs/docs-comum/spec.md) antes de rodar:

| Hipótese | Critério | Resultado |
|---|---|---|
| **H7:** a pasta comum entrega a mesma qualidade | toda rodada de F passa sem correção e segue 14 convenções ou mais, em cada agente | **Confirmada nos dois:** 5 de 5 em cada um, com 15 convenções no Claude Code e de 14 a 15 no Codex |
| **H8:** a pasta comum não sai mais cara que o OpenViking | custo mediano de F em até US$ 0,93 (Claude Code) | **Confirmada, perto do limite:** US$ 0,91 |

| Claude Code | E: OpenViking + instrução | F: docs/ + instrução |
|---|---|---|
| Sucesso sem correção | 5 de 5 | 5 de 5 |
| Convenções seguidas (de 15) | 15 (15–15) | 15 (15–15) |
| Custo por rodada (US$) | 0,85 (0,81–0,89) | 0,91 (0,82–1,02) |
| Tokens, com cache lido (mil) | 1.372 (1.197–1.397) | 1.290 (1.048–1.661) |
| Chamadas de ferramenta | 59 (53–66) | 115 (74–133) |

![Custo, tokens e convenções dos cenários B a F, com um ponto por rodada](docs/results/etapa-3/claude/comparativo.svg)

| Codex | E: OpenViking + instrução | F: docs/ + instrução |
|---|---|---|
| Sucesso sem correção | 5 de 5 | 5 de 5 |
| Convenções seguidas (de 15) | 15 (15–15) | 15 (14–15) |
| Tokens, com cache lido (mil) | 1.807 (978–3.561) | 1.601 (1.102–2.758) |
| Chamadas de ferramenta | 26 (18–39) | 38 (18–40) |

![Tokens e convenções dos cenários B a F no Codex, com um ponto por rodada](docs/results/etapa-3/codex/comparativo.svg)

Pela leitura combinada na spec, o ganho do cenário E veio da instrução, e o servidor não fez falta nesta tarefa. As rodadas de E são da etapa 2, feitas no mesmo dia e com as mesmas versões. A diferença de tokens no Codex é pequena perto da variação entre as rodadas, então não dá para usar. O detalhe está em [`docs/evidence/06-pasta-comum-no-lugar-do-servidor.md`](docs/evidence/06-pasta-comum-no-lugar-do-servidor.md).

## Conclusão

1. **Ter as convenções escritas vale a pena.** Sem contexto, os dois agentes entregaram uma API correta fora da arquitetura do projeto, e em 7 de 8 rodadas mexeram num construtor que já existia.
2. **Um `AGENTS.md` curto foi a melhor escolha nas duas etapas.** Ele seguiu as 15 convenções em todas as 18 rodadas, com a menor mediana de custo no Claude Code.
3. **O OpenViking compensa contra carregar tudo, quando há muito para carregar.** Com 200 KB, ele custou menos da metade do `AGENTS.md` completo no Claude Code. Com 13,8 KB, a economia não apareceu.
4. **Uma pasta comum fez o mesmo que o servidor.** Com a mesma instrução, os arquivos em `docs/` deram a mesma qualidade nos dois agentes, por um custo parecido no Claude Code, sem servidor nem modelos para manter.
5. **Se usar o OpenViking, escreva no `AGENTS.md` onde ele está e quando consultar.** Sem isso, o Codex ignorou o servidor nas 8 rodadas.

## Limites do estudo

- **É um estudo de caso.** Uma tarefa, um projeto pequeno, dois agentes, 5 rodadas por cenário (3 no Codex da etapa 1). Não há teste estatístico, só a descrição do que foi medido.
- **A tarefa é fácil para o modelo.** 81 das 82 rodadas chegaram a 18 de 18, então a aceitação quase não separa os cenários. Uma tarefa mais difícil pode dar outro resultado.
- **O contexto foi escrito para este experimento.** A pasta `contexto/`, a spec e os testes foram escritos com ajuda de IA e revisados pelo autor antes das rodadas. As convenções medidas são as que estão no contexto, o que favorece B, C e D. Num projeto real, a documentação costuma ser maior e mais desatualizada.
- **O cenário B da etapa 2 é um extremo.** Pouca gente põe a documentação de seis projetos num `AGENTS.md` só, e isso favorece a H3.
- **Os projetos são do mesmo autor.** Parte das convenções coincide entre eles, o que pode ter ajudado o cenário B.
- **O resumo enxuto foi escrito para este projeto.** Manter um por projeto tem um custo, que não foi medido.
- **Na etapa 2, várias rodadas dividiram a máquina.** O tempo de cada uma não serve para comparar.
- **Parte das convenções passa sem mérito.** Algumas regras proíbem algo que A não chegou a usar, então de 4 a 6 em A não quer dizer que o agente descobriu essas convenções.
- **Os resumos do OpenViking têm erros.** Eles foram gerados por um modelo local pequeno (`qwen3.5:9b`). Um modelo melhor pode mudar o que o agente decide abrir.
- **C e E usam só a recuperação.** A captura automática de memória ficou desligada, para uma rodada não ensinar a seguinte. Memória entre sessões e contexto dividido por um time não foram medidos.
- **O custo é só o do agente.** A indexação, a máquina e a manutenção do servidor não entram nos valores em dólar. A indexação foi medida à parte, em tempo e em tokens dos modelos locais.
- **O servidor é local, mas os agentes não.** A indexação e a busca rodaram na máquina, e os trechos entregues foram para os modelos do Claude Code e do Codex, na nuvem. Rodar o OpenViking localmente não garante que a documentação fique só na máquina.
- **O cache pesa no total de tokens.** A maior parte dos tokens é cache lido, que custa bem menos. Por isso o custo e os tokens aparecem separados.
- **O Codex não conseguiu fazer commit.** O sandbox dele não deixa gravar na pasta `.git`. Isso valeu para todos os cenários, e a avaliação lê os arquivos, não o commit.
- **As versões mudam rápido.** Os números valem para as versões da seção [Stack](#stack).

## O que daria mais confiança

Repetir as mesmas rodadas ajuda pouco. Pela variação medida, seriam necessárias cerca de 30 rodadas por cenário para distinguir B de C em tokens no Claude Code (estimativa aproximada, para 80% de chance de ver uma diferença desse tamanho). E isso só confirmaria uma diferença de uns 8%, que dificilmente muda uma decisão.

O que ajuda é variar as condições. As etapas 2 e 3 fizeram isso com o tamanho do contexto, a instrução e a pasta comum. Faltam, nesta ordem:

1. **Uma segunda tarefa, mais difícil.** Nesta, quase todos chegaram a 18 de 18.
2. **Documentação de verdade de um projeto grande**, em que nem o agente saiba de antemão qual pasta abrir.

## Quando o OpenViking pode compensar

- **Muita documentação e nenhum resumo pronto.** Foi o que a etapa 2 mediu: contra carregar tudo, ele custou menos da metade no Claude Code.
- **Contexto dividido entre projetos ou agentes.** Um servidor evita manter uma cópia em cada repositório. Este lab não mediu essa manutenção.
- **Memória entre sessões.** É a parte do OpenViking que ficou desligada aqui.

Nessas situações, vale deixar a instrução no `AGENTS.md` e conferir se o agente realmente busca o contexto. Para um projeto como o order-service, o resultado aponta para o mais simples: um `AGENTS.md` curto, só com o que o agente não descobre pelo código.

## Stack

- Claude Code 2.1.358 com `claude-sonnet-5-6`, sem interação (`claude -p`)
- Codex CLI 0.180.0 com `gpt-6-luna`, para a réplica
- [mattpocock/skills](https://github.com/mattpocock/skills) (commit `49dd158`), com o fluxo de implementação por spec
- OpenViking 0.6.0 no WSL, com o plugin no commit `a5b735a`, e modelos locais no Ollama: `qwen3-embedding:0.6b` e `qwen3.5:9b`
- Node.js 22 ou mais novo nos scripts, sem dependências
- Java 25, Gradle, JUnit e ArchUnit 1.4.2 na avaliação

O servidor do OpenViking usa a licença AGPLv3, e os plugins, a Apache-2.0. Nenhum dos dois está neste repositório: o `setup.mjs` baixa as versões fixas.

## Estrutura

```text
openviking-context-lab/
├── contexto/         # o contexto do projeto: arquitetura, convenções, erros, métricas, testes, ADRs
├── cenarios/         # o prompt, igual para todos, e o AGENTS.md enxuto do cenário D
├── avaliacao/        # testes escondidos (aceitação, regressão, convenções) e as soluções de controle
├── openviking/       # configuração do servidor
├── etapa-2/          # contexto grande e instrução do cenário E, com congelamento próprio
├── etapa-3/          # instrução do cenário F; usa o contexto da etapa 2
├── scripts/          # instalação, congelamento, rodadas, avaliação e análise; testes em scripts/test/
├── specs/            # spec e tasks do experimento (Spec-Driven Development, ver AGENTS.md)
├── docs/             # a spec da tarefa, resultados de cada rodada, CSV, evidências, linha do tempo
└── congelado.json    # impressão digital de tudo que define o experimento
```

O `congelado.json` guarda o hash de `contexto/`, `cenarios/`, `avaliacao/`, `openviking/` e da spec da tarefa, com as versões e os parâmetros. O script se recusa a rodar se algo mudou depois do congelamento, para nenhuma rodada ser comparada com outra feita em condições diferentes.

## Como rodar

Pré-requisitos: Windows 11 com WSL (Ubuntu), Git, Node.js 22+, JDK 25, Ollama e o Claude Code com login feito. O Codex é opcional. As 20 rodadas do Claude Code custaram o equivalente a US$ 15,77 em preço de API na etapa 1 e US$ 21,65 na etapa 2, com cerca de uma hora de agente em cada. As 5 da etapa 3 custaram US$ 4,55.

```bash
node scripts/setup.mjs claude             # skills e plugin, nas versões fixas
node scripts/setup.mjs openviking         # modelos do Ollama e servidor no WSL
node scripts/validate-evaluation.mjs      # prova que a avaliação separa certo de errado (~1 min)
node scripts/freeze.mjs                   # congela as entradas
node scripts/openviking.mjs load          # liga o servidor e indexa a pasta contexto/

node scripts/run-study.mjs --phase piloto      # 1 rodada por cenário, não conta para o resultado
node scripts/run-study.mjs --phase principal   # 20 rodadas
node scripts/run-study.mjs --phase principal --agent codex --parallel 3   # réplica: 12 rodadas
node scripts/first-delivery.mjs                # reavalia as primeiras entregas que falharam (--agent codex para a réplica)
node scripts/analyze.mjs                       # analise.md, comparativo.svg e o CSV
node scripts/openviking.mjs down
```

Para as etapas 2 e 3, os comandos são os mesmos com `ETAPA=2` ou `ETAPA=3` na frente, e `--rounds 5` também no Codex. A etapa 3 não usa o OpenViking. O `node scripts/build-context.mjs` monta o contexto grande de novo, a partir dos commits fixos.

**Todos os comandos podem ser repetidos.** Uma rodada pronta é pulada, e uma interrompida no meio recomeça do zero. Se o limite de uso do plano acabar, o script para com o código 2, e o mesmo comando continua depois. Neste repositório as 82 rodadas já estão prontas, então `--phase principal` não gasta nada; use `--redo` para refazer.

Opções do `run-study.mjs`:
- `--phase`: `piloto` ou `principal`.
- `--agent` (padrão `claude`): `claude` ou `codex`.
- `--rounds` (padrão 5 no Claude Code e 3 no Codex): rodadas por cenário.
- `--only C-3`: só uma rodada.
- `--parallel` (padrão 1): rodadas ao mesmo tempo.
- `--redo`: refaz as que já estão prontas.
- `--dry-run`: mostra o que falta, sem rodar.

Variáveis de ambiente:
- `ETAPA` (padrão `1`): `2` usa o contexto grande e grava em `docs/results/etapa-2/`; `3` põe esse contexto numa pasta do repositório e grava em `docs/results/etapa-3/`.
- `RUNS_DIR` (padrão `D:/ov-runs` no Windows): onde ficam as pastas de trabalho. Precisa ficar fora deste repositório, porque os agentes leem o `AGENTS.md` das pastas acima.
- `LAB_JAVA_HOME`: caminho do JDK 25, se ele não estiver em `~/.jdks`.
- `OV_DISTRO` (padrão `Ubuntu`): distribuição do WSL.

Para o Codex, rode `node scripts/setup.mjs codex`, faça o login, aprove os hooks do plugin em `/hooks` (com o `CODEX_HOME` que o script mostra) e use `--agent codex`.

Arquivos de cada rodada, em `docs/results/<agente>/<fase>/<cenário>-<n>/` (na etapa 2, `docs/results/etapa-2/...`):
- `round.json`: custo, tokens, chamadas, avaliações de cada entrega e versões.
- `solucao.patch`: o código entregue no fim.
- `solucao-passo-<n>.patch`: a entrega que falhou, quando houve correção.

## Testes

```bash
node --test scripts/test/*.test.mjs     # leitura dos transcripts, contas, plano, congelamento
node scripts/validate-evaluation.mjs    # avaliação contra a linha de base e duas soluções de controle
```

A validação roda os testes escondidos em três códigos conhecidos: o projeto sem a mudança (0 de 18 na aceitação e 0 de 15 nas convenções), uma solução que segue o contexto (18 e 15) e uma que funciona mas ignora as convenções (18 e 0).

**Erros de método corrigidos:** a primeira análise somou duas vezes o custo das rodadas com correção e colocava A em US$ 1,68. O Claude Code informa o total acumulado quando uma sessão é retomada, e o script agora desconta o que já tinha sido contado. Este e os outros erros estão em [`docs/evidence/03-erros-de-medicao.md`](docs/evidence/03-erros-de-medicao.md).

## Licença

[MIT](LICENSE). O OpenViking e os plugins têm licenças próprias, citadas em [Stack](#stack).
