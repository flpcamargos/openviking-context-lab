# Erros de medição encontrados e corrigidos

## 1. O custo das rodadas com correção contava duas vezes

Quando uma sessão é retomada com `--resume`, o `total_cost_usd` e o `modelUsage` do Claude Code trazem o total desde o começo, e não só o da retomada. O script somava as duas sessões. Na A-3:

| | Tokens de saída |
|---|---|
| Primeira sessão | 26.310 |
| Só a retomada (`usage`) | 6.289 |
| Total informado na retomada (`modelUsage`) | 32.599 |
| O que o script somava | 58.909 |

A conta 26.310 + 6.289 = 32.599 fecha nas quatro rodadas com correção. A mediana de custo de A caiu de US$ 1,68 para US$ 0,92. Os dados brutos estavam no `round.json`, então nenhuma rodada precisou ser refeita. O `scripts/test/claude.test.mjs` tem um teste para esse caso.

O Codex faz o mesmo na sessão retomada, e o adaptador dele já descontava.

## 2. Um problema do Gradle contou contra o agente (piloto do Codex)

As rodadas A-1 e B-1 do piloto do Codex aparecem com 0/0 na aceitação e duas correções. O código estava certo. O daemon do Gradle tinha sido criado dentro do sandbox de outra rodada e não tinha permissão na pasta desta:

```text
fileHashes.lock (Acesso negado)
```

Avaliado de novo, o mesmo código deu 18/18 nas duas, com 4/15 nas convenções em A e 15/15 em B. Agora o estudo tem os seus próprios daemons, e uma falha sem nenhuma tarefa do Gradle com erro interrompe a execução, em vez de virar nota. Os dois `round.json` ficaram como estavam, como registro. Eles são do piloto e não entram em nenhum resultado.

## 3. As skills não eram as da tag

As rodadas usaram uma cópia das skills que se identifica como 1.3.1, mas que é do commit `49dd158`, posterior à tag `v1.3.1`, com outro texto nas skills de implementação, TDD e revisão. O `setup.mjs` baixava a tag. O erro apareceu ao instalar o lab numa pasta limpa e comparar os arquivos. O script agora baixa o commit certo, e a comparação deu igual. As 20 rodadas usaram a mesma cópia, então a comparação entre cenários não muda.

## 4. O cenário sem contexto enxergava o OpenViking (piloto do Codex)

No piloto do Codex, as ferramentas do OpenViking apareciam na lista de A, B e D. O script desligava o plugin com `-c plugins."openviking-memory@openviking".enabled=false`, e o Codex ignora esse caminho sem avisar. Além disso, o Codex sincroniza os plugins da conta do ChatGPT de quem roda, e eles entravam em todos os cenários.

Agora o script passa a tabela `plugins` inteira, com o OpenViking ligado só em C e os plugins da conta desligados pelo nome. Antes das rodadas, ele confere o que o modelo receberia em A e em C, e para se estiver errado. O problema foi corrigido antes das rodadas principais do Codex. O piloto dele fica só como registro.

O Claude Code não teve esse problema: o `round.json` guarda os plugins e servidores MCP de cada sessão, e só as cinco rodadas de C tinham o OpenViking.

## 5. O Codex corta o `AGENTS.md` em 32 KiB sem avisar

Antes da etapa 2, um teste com um arquivo de 172 KB e quatro marcas espalhadas mostrou que o Codex não recebia nenhuma delas, e o Claude Code recebia as quatro. O padrão do Codex é ler só os primeiros 32 KiB. O script agora passa `project_doc_max_bytes` com 1 MiB em todos os cenários da etapa 2, e o mesmo teste mostrou as quatro marcas. Na etapa 1 o arquivo cabia no limite, então nada muda nela.

## 6. O login vencido quase virou nota

Perto do fim da etapa 2, o login do Claude Code venceu. O script parou só porque a mensagem tinha a palavra "limit", que ele procura para reconhecer a cota do plano. Com outro texto, a rodada seria avaliada sem o agente ter trabalhado. Agora o login vencido interrompe a execução com a mensagem certa, com teste. Nenhuma rodada pronta foi afetada.
