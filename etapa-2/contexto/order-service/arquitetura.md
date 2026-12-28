# Arquitetura

O order-service é uma API REST em Spring Boot que cadastra ordens de serviço, completa o endereço pelo CEP e processa as ordens num job.

## Partes do sistema

| Parte | Onde fica | Responsabilidade |
|---|---|---|
| API de cadastro | `controller`, `service`, `dto` | `POST /v1/service-orders`: valida, busca o logradouro e grava a ordem `OPEN` |
| Cliente ViaCEP | `client.address` | Cliente HTTP declarativo (`@HttpExchange`) que busca o logradouro pelo CEP |
| Job de processamento | `job`, `processor` | Job Quartz que percorre as ordens e aplica um processador por status |
| Persistência | `model`, `repository` | Entidade `ServiceOrder`, tabela `ORDER_OWNER.TB_SERVICE_ORDER` |
| Erros do cadastro | `exception`, `controller` | `ExceptionHandlerController` e o corpo `StandardError` |

## Dois estilos convivem

O código que veio de 2020 é organizado por camada (`controller`, `service`, `dto`, `exception`...). Ele é o **legado**: funciona, tem teste e não é reorganizado.

Código novo é organizado **por componente** (ADR 0001). Uma capacidade nova ganha um pacote próprio direto em `com.orderservice`, e não classes espalhadas pelas pastas do legado:

```text
com.orderservice.<componente>/
├── api/                          # contrato público: a única parte que os outros enxergam
│   ├── <Feature>Component.java   # interface
│   └── <Feature>Response.java    # record
├── <Feature>ComponentImpl.java   # implementa a interface e delega ao service
├── <Feature>Controller.java      # endpoints
├── <Feature>Service.java         # regras de negócio e transação
├── <Feature>ExceptionHandler.java
└── <Feature>AppExceptionCode.java
```

Regras de fronteira:

- Só o que está em `api/` é público. Todas as outras classes do componente são package-private.
- Um componente usa outro só pelo `api/` dele.
- Um componente pode usar do legado a entidade `ServiceOrder`, o `ServiceOrderRepository` e os enums. Ele não chama o `ServiceOrderService` do legado.
- O legado não depende de componentes novos.

## Componentes

| Componente | Capacidade | Contrato |
|---|---|---|
| `approval` | Consultar uma ordem e decidir sobre ela: aprovar ou recusar | `ApprovalComponent` |

O `approval` ainda não existe no código. O nome está reservado para a feature de aprovação.

## Job e API sobre os mesmos dados

O job lê todas as ordens e grava as que têm processador (`OPEN`, `CLOSED` e `WAITING_APPROVAL`). Ele não é o dono das decisões: quem tira uma ordem de `WAITING_APPROVAL` é uma pessoa, pela API. Nenhum processador muda o status de uma ordem que espera aprovação.
