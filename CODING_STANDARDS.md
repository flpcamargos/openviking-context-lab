# Padrões de Codificação

Se uma spec aprovada exigir algo diferente, seguir a spec e registrar o motivo.

## 1. Stack

- Scripts em Node.js 22+, módulos ES (`.mjs`), sem dependências nem etapa de build.
- Testes dos scripts com `node:test` e `node:assert`.
- Avaliação em Java 25, JUnit, AssertJ e ArchUnit.

Não adicionar dependência sem justificativa na spec.

## 2. Idioma

- Código (arquivos, funções, variáveis): inglês.
- Comentários, mensagens, specs e documentação: português.
- Nomes de teste: português, no padrão da seção 5.
- `README.en.md`: inglês, com os mesmos números, tabelas e links do `README.md`.

## 3. Organização

- `scripts/*.mjs`: um comando por arquivo, com o uso num comentário no topo.
- `scripts/lib/`: o que mais de um comando usa. Cada agente tem o seu adaptador (`claude.mjs`, `codex.mjs`), com o mesmo formato de retorno.
- `scripts/lib/config.mjs`: versões, caminhos e parâmetros. Nenhum outro arquivo fixa versão, com uma exceção: o commit das skills fica no `setup.mjs`, porque foi descoberto depois do congelamento (`docs/evidence/03-erros-de-medicao.md`).

## 4. Boas práticas

- **Idempotência:** todo comando pode ser repetido. O que já está pronto é pulado, e o que ficou pela metade recomeça.
- **Gravação atômica:** resultados são gravados com `writeAtomic`. A existência do `round.json` marca a rodada como pronta, então ele é o último arquivo a ser gravado.
- **Dado bruto junto:** o `round.json` guarda o que o agente informou, além das contas, para um erro de conta não obrigar a repetir a rodada.
- Funções que leem ou calculam ficam separadas das que executam, para serem testadas sem rodar um agente.
- Nunca engolir exceções. Comentários explicam o porquê.
- Nunca gravar credenciais nem caminhos pessoais nos resultados.

## 5. Testes

- Nome: `dado <contexto>, quando <ação>, deve <resultado>`, omitindo a parte que não se aplica.
- Testes dos scripts não chamam agente, rede nem Gradle.
- A avaliação é testada pelas soluções de controle, com o `validate-evaluation.mjs`.
