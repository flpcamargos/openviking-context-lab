# O agente leu quase todo o contexto pelo OpenViking

**O que se esperava:** o plugin entrega os trechos mais próximos do pedido, o agente abre um ou dois documentos, e o cenário C gasta menos tokens que o `AGENTS.md` completo.

**O que aconteceu:** nas cinco rodadas, o hook injetou 1.253 tokens (8 entradas, sempre as mesmas, porque o prompt não muda). Em seguida, o agente listou a pasta e leu quase todos os documentos de uma vez.

Primeira leitura do agente principal na rodada C-2, com 13 documentos numa chamada:

```text
mcp__openviking__tree {"uri":"viking://resources/order-service"}
mcp__openviking__read {"uris":[
  ".../adr/0001-componente-novo-em-pacote-proprio.md", ".../adr/0002-problem-details-nos-endpoints-novos.md",
  ".../adr/0003-nomes-e-tags-de-metricas.md", ".../adr/0004-sem-lock-nas-transicoes.md",
  ".../adr/0005-decisao-e-um-sub-recurso.md", ".../convencoes.md", ".../erros.md", ".../metricas.md",
  ".../testes.md", ".../glossario.md", ".../operacao.md",
  ".../arquitetura/Componentes.md", ".../arquitetura/Dois_estilos_convivem.md"]}
```

(Os caminhos foram encurtados.)

A skill de implementação termina com uma revisão de código, feita por subagentes. Um subagente começa sem o que o principal já leu, então ele buscou os documentos de novo:

| Rodada | Leituras do agente principal | Leituras dos subagentes |
|---|---|---|
| C-1 | 1 | 1 |
| C-2 | 1 | 2 |
| C-3 | 1 | 1 |
| C-4 | 1 | 2 |
| C-5 | 2 (uma sem argumentos, que falhou) | 1 |

**O que isso explica:** o conteúdo que chega ao agente em C é parecido com o de B, com chamadas a mais para buscá-lo. Por isso C não ficou abaixo de B em tokens.

**O que isso não prova:** a pasta `contexto/` tem 13,8 KB. Com um contexto maior, o agente não teria como ler tudo de uma vez, e o comportamento pode ser outro.
