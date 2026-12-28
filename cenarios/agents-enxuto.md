# AGENTS.md

Só o que não está no README nem fica claro pelo código.

## Código novo

- Uma capacidade nova é um componente em `com.orderservice.<componente>`, e não classes nas pastas por camada, que são legado e não são reorganizadas. A aprovação é o componente `approval`.
- O contrato (`<Feature>Component` e `<Feature>Response`, um `record`) fica em `api/` e é público. O resto é package-private: `<Feature>ComponentImpl`, `<Feature>Controller`, `<Feature>Service`, `<Feature>AppExceptionCode`.
- O componente pode usar do legado a entidade, o repositório e os enums, mas não o `ServiceOrderService`.
- Injeção por construtor. `@Transactional` no service. `@Operation` em todo endpoint.
- Recusar é `reject` no código.
- Dados pessoais do cliente não vão para o log.
- Sem dependência nova, `@Version`, lock ou tabela de histórico.

## Erros

Endpoints novos respondem `application/problem+json` (`ProblemDetail`) com a propriedade `code`, vinda do enum `<Feature>AppExceptionCode`, num `@RestControllerAdvice` do componente. Códigos da aprovação: `ORDER_NOT_FOUND` (404) e `TRANSITION_NOT_ALLOWED` (409). O `ExceptionHandlerController` não recebe casos novos.

## Métricas

`<componente>.<evento>`: `approval.transition`, um contador só, com as tags `from` e `to` (nomes do `StatusType`). Nunca usar id como tag. Conta só a mudança gravada.

## Testes

- `./gradlew test`, sem Docker.
- Nome: `dado<Contexto>_quando<Ação>_deve<Resultado>`, em português.
- Service com Mockito e `SimpleMeterRegistry`; endpoint com `@WebMvcTest`. Sem `ArgumentCaptor` nem `lenient()`.

## Documentação

Endpoint novo entra no README, em "O que tem dentro".
