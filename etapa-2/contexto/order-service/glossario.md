# Glossário

| Termo | No código | Significado |
|---|---|---|
| Ordem de serviço | `ServiceOrder` | Pedido de trabalho aberto por um cliente. O id é o `oidServiceOrder` |
| Aberta | `OPEN` | Acabou de ser cadastrada |
| Em processamento | `PROCESSING` | O job já pegou a ordem |
| Pausada | `PAUSED` | O trabalho parou por um motivo externo |
| Aguardando aprovação | `WAITING_APPROVAL` | Espera a decisão de uma pessoa |
| Pronta para execução | `READY_RUN` | Foi aprovada e pode ser executada. "Aprovada" não é um status à parte |
| Encerrada | `CLOSED` | Não terá mais trabalho, porque terminou ou porque foi recusada |
| Decisão | | Aprovar ou recusar. Só existe para uma ordem em `WAITING_APPROVAL` |
| Transição | | Mudança de status que foi gravada. Repetir uma decisão já tomada não é uma transição |
| Data de encerramento | `closingDate` | Até a ordem encerrar, é uma previsão. Depois, é o momento real |
| Responsável | `responsible` | Quem cuida da ordem. Hoje é um valor fixo |

"Recusar" é o termo do domínio, e no código ele é `reject`. Não usar `deny`, `refuse` nem `cancel`.
