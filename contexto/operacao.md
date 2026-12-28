# Operação e integrações

## Banco

- PostgreSQL em produção e H2 nos testes de repositório.
- O schema `ORDER_OWNER` é criado pelo Hibernate na subida (`ddl-auto=create-drop`). Não há Flyway nem Liquibase: uma coluna nova entra pela entidade.
- As colunas têm nome próprio (`OID_SERVICE_ORDER`, `TP_STATUS`, `DT_CLOSING`), com prefixo `TP_` para tipo e `DT_` para data. O nome sempre vai no `@Column`.
- Enums são gravados como texto (`EnumType.STRING`). A posição no enum não tem significado.

## ViaCEP

- Só o cadastro chama o ViaCEP. Consultar ou decidir sobre uma ordem não depende de serviço externo.
- Uma falha do ViaCEP vira `HttpClientException`, tratada no `ExceptionHandlerController`.
- Os testes nunca chamam o ViaCEP de verdade.

## Job Quartz

- O `ProcessingJob` só dispara na primeira hora do dia, de 5 em 5 minutos.
- Um processador novo implementa `ProcessesServiceOrder` e entra sozinho na lista injetada. Não existe `switch` por status, e ele não deve ser criado.
- O job e a API gravam a mesma tabela, sem lock. O volume atual não justifica controle de concorrência (ADR 0004).

## Actuator

- Estão expostos `health`, `info` e `prometheus`. Nenhum outro endpoint é aberto sem decisão registrada.

## Configuração

- Credenciais chegam por variável de ambiente. Nada de senha no repositório, nem como valor padrão.
