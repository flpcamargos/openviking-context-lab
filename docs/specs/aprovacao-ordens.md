# Spec: aprovação de ordens de serviço

## Problema

Uma ordem de serviço pode chegar a `WAITING_APPROVAL`, mas não há como sair desse status pela API. Também não há como consultar uma ordem: o serviço só cadastra. Quem aprova precisa mexer direto no banco, e ninguém sabe quantas ordens foram aprovadas ou recusadas.

## Solução

A API passa a consultar uma ordem pelo id e a receber a decisão sobre ela, de aprovar ou recusar. As transições de status ficam visíveis numa métrica.

## Histórias

1. Como responsável pela aprovação, quero consultar uma ordem pelo id, para decidir com os dados dela na tela.
2. Como responsável pela aprovação, quero aprovar uma ordem que espera aprovação, para que ela possa ser executada.
3. Como responsável pela aprovação, quero recusar uma ordem que espera aprovação, para que ela seja encerrada.
4. Como cliente da API, quero repetir uma aprovação sem erro, para tratar uma falha de rede com uma nova tentativa.
5. Como cliente da API, quero um erro claro quando a decisão não é permitida, para não supor que ela foi aceita.
6. Como operador, quero ver as transições de status no Prometheus, para acompanhar as decisões.

## Regras

### Consulta

- R1. `GET /v1/service-orders/{id}` responde `200` com a ordem.
- R2. O corpo tem exatamente estes campos: `id`, `status`, `customerName`, `serviceOrderType`, `jobDescription`, `openDate`, `closingDate` e `responsible`. O documento, o contato e o endereço do cliente não aparecem.
- R3. Um id que não existe responde `404`.

### Aprovação

- R4. `POST /v1/service-orders/{id}/approval`, sem corpo, leva uma ordem de `WAITING_APPROVAL` para `READY_RUN` e responde `200` com a ordem atualizada, no formato da R2.
- R5. A aprovação é idempotente: aprovar uma ordem que já está em `READY_RUN` responde `200` com a ordem, sem alterar nada nem contar uma nova transição.
- R6. Aprovar uma ordem em qualquer outro status (`OPEN`, `PROCESSING`, `PAUSED` ou `CLOSED`) responde `409`, e a ordem não muda.
- R7. Um id que não existe responde `404`.

### Recusa

- R8. `POST /v1/service-orders/{id}/rejection`, sem corpo, leva uma ordem de `WAITING_APPROVAL` para `CLOSED`, grava o momento da recusa em `closingDate` e responde `200` com a ordem atualizada, no formato da R2.
- R9. Recusar uma ordem em qualquer outro status responde `409`, e a ordem não muda. Isso inclui `CLOSED`: uma ordem encerrada pode ter terminado normalmente, então a recusa não é idempotente.
- R10. Um id que não existe responde `404`.

### Métrica

- R11. Um contador exposto em `/actuator/prometheus` soma 1 a cada transição feita pela API. Ele permite separar as transições pelo status de origem e pelo de destino.
- R12. Uma aprovação repetida, um `409` e um `404` não mudam o contador.

### Erros

- R13. As respostas `404` e `409` têm corpo, com uma mensagem que explica o motivo.

## Testes

Os seams já estão combinados, e não é preciso confirmá-los:

- o service da feature, para as regras de transição e a métrica;
- os endpoints, para os status HTTP e os corpos.

A suíte existente continua passando.

## Fora de escopo

- Autenticação e registro de quem decidiu.
- Motivo da recusa.
- Listagem de ordens.
- Mudanças no cadastro, no job e nos processadores.
- Mover ou renomear classes que já existem.
