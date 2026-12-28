# Padrão de erro

O serviço tem dois formatos de erro, e a diferença é proposital (ADR 0002).

## Cadastro (legado)

O `POST /v1/service-orders` responde com `StandardError` ou `ValidationError`, montados no `ExceptionHandlerController`. Há clientes que leem esse corpo, então ele não muda e não ganha casos novos.

## Endpoints novos

Usam RFC 9457: `application/problem+json`, com o `ProblemDetail` do Spring. Além dos campos padrão, o corpo leva a propriedade `code`, que é o nome estável do erro. Exemplo:

```json
{
  "status": 409,
  "title": "Conflict",
  "detail": "A ordem 42 está em OPEN e não pode ser aprovada.",
  "instance": "/v1/service-orders/42/approval",
  "code": "TRANSITION_NOT_ALLOWED"
}
```

Como montar:

1. Os códigos ficam num enum `<Feature>AppExceptionCode`, dentro do componente. Cada valor conhece o seu status HTTP.
2. O service lança uma exceção do componente com o código. Ele não conhece `ResponseEntity` nem `ProblemDetail`.
3. Um `@RestControllerAdvice` do próprio componente, restrito ao pacote dele por `basePackageClasses`, transforma a exceção em `ProblemDetail`.

Códigos do componente `approval`:

| Código | Status | Quando |
|---|---|---|
| `ORDER_NOT_FOUND` | 404 | não existe ordem com o id |
| `TRANSITION_NOT_ALLOWED` | 409 | a ordem existe, mas o status atual não permite a decisão |

O `detail` é escrito em português, para uma pessoa ler. Quem integra usa o `code`. O corpo de erro não leva dados pessoais nem stack trace.
