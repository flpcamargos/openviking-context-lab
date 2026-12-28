# O Codex não abriu o contexto do OpenViking

**O que aconteceu:** nas três rodadas do cenário C com o Codex, o plugin injetou os resumos em cada prompt, e o agente não fez nenhuma chamada às ferramentas do OpenViking. As soluções seguiram 3 ou 4 das 15 convenções, o mesmo que sem contexto.

## O que chegou no primeiro prompt

O hook injetou 1.525 tokens, com 8 entradas:

| Documento | Como chegou |
|---|---|
| `arquitetura` (visão geral) | resumo |
| `arquitetura` (componentes) | resumo |
| `glossario.md` | resumo |
| `testes.md` | resumo |
| `operacao/` e `operacao.md` | resumo |
| pastas `arquitetura` e raiz | só o endereço |

Faltaram justamente `convencoes.md`, `erros.md`, `metricas.md` e as decisões de arquitetura (`adr/`), que têm as regras medidas. A busca ordena por semelhança com o pedido, e o pedido fala em implementar uma spec e seguir as convenções, sem dizer quais.

No Claude Code, o primeiro prompt também não trouxe esses três documentos. A diferença é o passo seguinte: o Claude listou a pasta e leu quase tudo ([evidência 01](01-openviking-leu-quase-tudo.md)), e o Codex seguiu direto para o código.

O resumo de `convencoes.md` só apareceu no Codex depois da primeira correção, porque a mensagem de correção puxou outros documentos. Mesmo assim ele não abriu o arquivo, e só corrigiu o erro informado.

## As ferramentas funcionavam

Num teste à parte, com a mesma configuração das rodadas, o pedido explícito para ler `convencoes.md` funcionou (`mcp_tool_call read completed`). Então o agente podia ter lido, e não leu.

O texto que o plugin põe antes dos resumos pode ter ajudado nisso. Ele apresenta o conteúdo como o histórico salvo do usuário, que não é "established fact". Este estudo não testou outro texto.

**O que isso mostra:** com recuperação sob demanda, o resultado depende da iniciativa do agente. O `AGENTS.md` entra inteiro na sessão e funcionou nos dois agentes.

**O que isso não prova:** são 3 rodadas, com um modelo e um esforço de raciocínio (`medium`). Uma instrução no `AGENTS.md` mandando consultar o OpenViking mudou o resultado na etapa 2 ([evidência 05](05-instrucao-e-contexto-grande.md)).
