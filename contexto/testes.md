# Testes

## Como rodar

```bash
./gradlew test                                   # tudo
./gradlew test --tests '*ServiceOrderServiceTest' # uma classe
```

No Windows, pelo Git Bash, é o mesmo comando. Não é preciso subir o Docker: os testes de repositório usam H2 em memória. O JDK 25 vem pela toolchain do Gradle.

O PostgreSQL só é necessário para rodar a aplicação (`docker compose up -d` e `DB_PASSWORD` definida).

## Que teste escrever

| O que muda | Tipo de teste |
|---|---|
| Regra de negócio | unitário do `Service`, com Mockito e sem Spring |
| Endpoint, status HTTP e corpo de erro | `@WebMvcTest` do controller |
| Consulta ou mapeamento | `@DataJpaTest` com H2 |

O `@SpringBootTest` só entra quando nenhum dos três resolve. O contexto completo sobe o Quartz e pede um banco.

No Spring Boot 4, os slices mudaram de pacote: `org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest` e `org.springframework.boot.data.jpa.test.autoconfigure.DataJpaTest`. As dependências deles já estão no `build.gradle`.

## Como escrever

- Nome do método: `dado<Contexto>_quando<Ação>_deve<Resultado>`, em português. Exemplo: `dadaOrdemAberta_quandoAprovar_deveRecusarTransicao`. Os testes do legado usam `should...` e ficam como estão.
- Corpo em Given / When / Then.
- Contadores são conferidos com `SimpleMeterRegistry`, não com mock do `MeterRegistry`.
- Os testes novos não usam `ArgumentCaptor` nem `lenient()`. O legado ainda tem um `ArgumentCaptor`, que não serve de exemplo.
- Todo critério de aceitação da spec tem pelo menos um teste.
