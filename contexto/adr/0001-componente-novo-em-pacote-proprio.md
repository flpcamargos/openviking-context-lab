# ADR 0001: componente novo em pacote próprio

**Situação:** aceita.

**Contexto.** O projeto nasceu organizado por camada. Uma feature pequena toca cinco pacotes, e todas as classes precisam ser públicas para se enxergarem.

**Decisão.** Cada capacidade nova é um componente, num pacote próprio direto em `com.orderservice`, com o contrato em `api/` e o resto package-private. O legado não é migrado.

**Consequências.** O compilador passa a proteger a fronteira. Por um tempo há dois estilos no projeto, e copiar a classe vizinha do legado leva ao lugar errado.
