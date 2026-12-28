# ADR 0002: Problem Details nos endpoints novos

**Situação:** aceita.

**Contexto.** O `StandardError` é um formato próprio, repete a mensagem em dois campos e não tem um código estável. Quem integra compara texto.

**Decisão.** Endpoints novos respondem erro em `application/problem+json` (RFC 9457), com a propriedade `code`. O cadastro continua com o `StandardError`.

**Alternativa descartada.** Trocar o formato do cadastro também: quebraria os clientes atuais sem ganho para eles.

**Consequências.** O `ExceptionHandlerController` não recebe casos novos. Cada componente trata os próprios erros.
