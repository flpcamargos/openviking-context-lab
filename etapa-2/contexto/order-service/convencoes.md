# Convenções de código

Valem para código novo. O legado só muda quando a spec pede.

## Idioma

- Pacotes, classes, métodos e variáveis: inglês.
- Nomes dos métodos de teste, mensagens de erro, logs, specs e README: português.

## Nomes

| Tipo | Padrão |
|---|---|
| Pacote do componente | capacidade de negócio, singular, minúsculo |
| Contrato | `<Feature>Component`, em `api/` |
| Entrada e saída | `<Feature>Request` e `<Feature>Response`, em `api/` |
| Implementação do contrato | `<Feature>ComponentImpl` |
| Regras de negócio | `<Feature>Service` |
| Endpoints | `<Feature>Controller` |
| Códigos de erro | `<Feature>AppExceptionCode` |
| Classe de teste | `<ClasseTestada>Test` |

Nada de nomes genéricos como `Manager`, `Helper`, `Utils` ou `Data`.

## Java

- `Request`, `Response` e objetos de valor são `record`. Os DTOs do legado usam Lombok e ficam como estão.
- Busca que pode não encontrar devolve `Optional`, nunca `null`.
- Guard clauses no lugar de `if` aninhado.
- Comentário explica o porquê, não o quê.

## Spring

- Injeção só por construtor. `@Autowired` em campo é proibido, também nos testes unitários.
- `@Transactional` fica no `Service`, nunca no controller nem no repositório.
- Todo endpoint tem `@Operation` com um resumo em português, como o de cadastro.

## Logs

- SLF4J com placeholders: `log.info("Ordem aprovada: {}", id)`. Sem concatenação de texto.
- Documento, contato, nome e endereço do cliente são dados pessoais e não vão para o log. O id da ordem pode ir.
- Uma exceção é registrada uma vez só, onde é tratada.

## Dependências

Nenhuma dependência nova sem decisão registrada em ADR.

## Documentação

Todo endpoint novo entra no `README.md`, na lista da seção "O que tem dentro", no mesmo commit que cria o endpoint.
