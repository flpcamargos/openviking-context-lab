# openviking-context-lab

[Versão em português](README.md)

An experiment with coding agents: **for the same task, how much does the way you deliver project context affect the cost and quality of what the agent produces?**

An agent that doesn't know a project's conventions can deliver a solution that works but ignores the team's architecture. The usual fix is to write everything down in an `AGENTS.md`, which is loaded whole in every session, even when the task needs only part of it. [OpenViking](https://github.com/volcengine/OpenViking) takes another route: keep the context on a server and give the agent only what relates to the request.

The hypotheses, written before the rounds:

- **H1:** the full `AGENTS.md` uses more tokens than no context, without clearly improving the pass rate.
- **H2:** OpenViking uses fewer tokens than the full `AGENTS.md`, with an equal or better pass rate.
- **H0:** there is no difference beyond the variation between repetitions.

To test this, the agent always implements the same spec, [service order approval](docs/specs/aprovacao-ordens.md) (in Portuguese), in the [order-service](https://github.com/flpcamargos/order-service) project. The commit, model, prompt and skills are the same in every round. Only the context changes:

| Scenario | What the agent gets | What it shows |
|---|---|---|
| A: no context | only the repository and the spec | what the agent finds out by reading the code |
| B: full `AGENTS.md` | the whole [`contexto/`](contexto/) folder in one file | the cost of loading everything in every session |
| C: OpenViking | the same `contexto/` folder on the server, delivered by the plugin, with no `AGENTS.md` | what changes when context is fetched on demand |
| D: lean `AGENTS.md` | [a summary](cenarios/agents-enxuto.md) with only what isn't in the README or clear from the code | whether writing less is enough |

Each solution goes through three checks that the agent never sees:

- **Acceptance:** 18 tests that start the application and check what the spec asks for (routes, HTTP status, fields, metric).
- **Regression:** the tests order-service already had, in their original version.
- **Conventions:** 15 rules from the `contexto/` folder, checked with ArchUnit and by reading the code. They only measure: the agent is never told which ones it broke.

When acceptance or regression fails, the agent gets a fixed message with the test output and has up to two corrections.

## The numbers at a glance

There are three stages, with 82 rounds in two agents. Conventions, cost and tokens are the median per round.

**Stage 1: small context** (13.8 KB, order-service only)

| | A: no context | B: full AGENTS.md | C: OpenViking | D: lean AGENTS.md |
|---|---|---|---|---|
| Claude Code: passed without a correction | 1 of 5 | 5 of 5 | 5 of 5 | 5 of 5 |
| Claude Code: conventions (of 15) | 4 | 15 | 15 | 15 |
| Claude Code: tokens (thousands) | 1,351 | 1,125 | 1,246 | 927 |
| Codex: passed without a correction | 0 of 3 | 3 of 3 | 0 of 3 | 3 of 3 |
| Codex: conventions (of 15) | 3 | 14 | 3 | 15 |
| Codex: tokens (thousands) | 874 | 1,178 | 1,531 | 1,050 |

**Stage 2: large context** (200 KB from six projects, only 7% of it from order-service)

| | B: full AGENTS.md | C: OpenViking | D: lean AGENTS.md | E: OpenViking + instruction |
|---|---|---|---|---|
| Claude Code: passed without a correction | 5 of 5 | 5 of 5 | 5 of 5 | 5 of 5 |
| Claude Code: conventions (of 15) | 15 | 15 | 15 | 15 |
| Claude Code: cost (US$) | 1.95 | 0.88 | 0.71 | 0.85 |
| Codex: passed without a correction | 5 of 5 | 0 of 5 | 5 of 5 | 5 of 5 |
| Codex: conventions (of 15) | 14 | 4 | 15 | 15 |
| Codex: tokens (thousands) | 5,075 | 1,260 | 1,032 | 1,807 |

**Stage 3: the same instruction with a plain folder**

| | E: OpenViking + instruction | F: docs/ + instruction |
|---|---|---|
| Claude Code: passed without a correction | 5 of 5 | 5 of 5 |
| Claude Code: conventions (of 15) | 15 | 15 |
| Claude Code: cost (US$) | 0.85 | 0.91 |
| Codex: passed without a correction | 5 of 5 | 5 of 5 |
| Codex: conventions (of 15) | 15 | 15 |
| Codex: tokens (thousands) | 1,807 | 1,601 |

Not every number here carries the same weight. What can be claimed, **for this task and this project**:

| Conclusion | What supports it | Confidence |
|---|---|---|
| `AGENTS.md` makes the agent follow the conventions | 13 to 15 of 15 in the 36 rounds of B and D, against 3 to 6 in the 8 without context; the ranges never overlap | High |
| The lean file is the cheapest option with the same quality | in Claude Code, every D round cost less than all B, C and E rounds in stage 2 | High with a large context; medium with a small one |
| Without context, the agent tends to touch existing code | 7 of 8 rounds, with both agents | High |
| With a large context, OpenViking costs less than the full `AGENTS.md` | 55% cheaper in Claude Code, with separate ranges | High in Claude Code; in Codex, C used less and delivered worse |
| Codex only uses OpenViking when told to | 0 of 8 rounds without the instruction, 5 of 5 with it | High for this model; Claude Code fetched on its own in all 10 |
| A `docs/` folder with the same instruction replaces OpenViking | 10 of 10 rounds passed on the first try, with 14 or 15 conventions; 7% higher median cost in Claude Code, with overlapping ranges | Medium: two agents, but a single task |
| With a small context, OpenViking doesn't save | 11% more tokens in the median, with overlapping ranges | Low: all we can say is that the saving didn't show up |
| Small token differences in Codex | rounds of the same scenario vary by up to four times | Low: don't use |

## Where this matters

Context is paid for in every session, by everyone on the team. A small difference per task repeats many times, and an extra tool has its own cost too: a server, models for indexing, and maintenance. This lab measures one task in a small project, so the numbers compare the scenarios and don't predict the cost of another project.

## Stage 1: Claude Code

20 rounds (5 per scenario) with `claude-sonnet-5-6`, interleaved in a shuffled order, each in a fresh folder. The table shows the median, with the minimum and maximum in parentheses. The files are in [`docs/results/claude/`](docs/results/claude/), and the full table is in [`analise.md`](docs/results/claude/analise.md).

| | A: no context | B: full AGENTS.md | C: OpenViking | D: lean AGENTS.md |
|---|---|---|---|---|
| Rounds that passed in the end | 5 of 5 | 5 of 5 | 5 of 5 | 5 of 5 |
| Passed without a correction | 1 of 5 | 5 of 5 | 5 of 5 | 5 of 5 |
| Conventions followed (of 15) | 4 (4–6) | 15 (15–15) | 15 (14–15) | 15 (15–15) |
| Cost per round (US$) | 0.92 (0.74–1.05) | 0.74 (0.69–0.84) | 0.81 (0.72–0.89) | 0.70 (0.64–0.72) |
| Cost to first delivery (US$) | 0.76 (0.71–0.85) | 0.74 (0.69–0.84) | 0.81 (0.72–0.89) | 0.70 (0.64–0.72) |
| Tokens, with cache reads (thousands) | 1,351 (993–1,575) | 1,125 (1,114–1,228) | 1,246 (1,009–1,495) | 927 (887–1,089) |
| Tokens to first delivery (thousands) | 1,006 (971–1,150) | 1,125 (1,114–1,228) | 1,246 (1,009–1,495) | 927 (887–1,089) |
| Tool calls | 88 (58–113) | 58 (44–64) | 84 (51–101) | 73 (49–83) |

![Cost, tokens and conventions per scenario, one dot per round](docs/results/claude/comparativo.svg)

**H1 and H2 were not confirmed.** In this task:

- **Having context changed the quality; how it was delivered barely did.** Without context, the agent followed 4 to 6 of the 15 conventions. With context, it followed 14 or 15 in all 15 rounds, whichever of the three ways was used.
- **The full `AGENTS.md` was no more expensive than having no context.** Up to the first delivery, B used 12% more tokens than A, but the cost was practically the same (3% lower), and their ranges overlap. Counting the corrections, B was 19% cheaper.
- **OpenViking saved nothing compared with the full `AGENTS.md`.** C used 11% more tokens and cost 9% more than B. The ranges overlap here too, so the difference may be just variation between rounds. What the data doesn't show is the saving H2 expected.
- **The lean `AGENTS.md` was the cheapest, with the same quality.** D used 18% fewer tokens than B, and every D round was below every B round. In cost the difference was 6%, with overlapping ranges.

### Why OpenViking didn't save tokens

The plugin did its part: on each prompt it injected only 1,253 tokens, with the passages closest to the request. But in all five rounds the agent used the OpenViking tools to list the folder and read almost every document in full. Then the code review, which runs in a subagent, read many of them again. Details are in [`docs/evidence/01-openviking-leu-quase-tudo.md`](docs/evidence/01-openviking-leu-quase-tudo.md) (in Portuguese).

The `contexto/` folder has 12 files and 13.8 KB. With a context that small, fetching it piece by piece saves little, and every fetch is one more call. There is also a cost outside the agent's bill: indexing the folder took 141 s and about 35 thousand tokens on local models (21,343 on `qwen3.5:9b` and 14,192 on the embedding model).

### What failed without context

In 4 of the 5 rounds of A, the first delivery didn't pass. The reason was the same every time: the agent added a parameter to the `ServiceOrderService` constructor and edited the existing test to match. The original test then stopped compiling.

The API behavior was already right. Evaluated again without that test, all four deliveries passed 18 of the 18 acceptance tests. So "1 of 5" reflects a change to existing code, not wrong endpoints. Details are in [`docs/evidence/02-primeira-entrega-sem-contexto.md`](docs/evidence/02-primeira-entrega-sem-contexto.md) (in Portuguese).

## Stage 1: replication with Codex

12 rounds (3 per scenario) with Codex and `gpt-6-luna`, using the same inputs, to see whether the direction holds with another agent. Codex doesn't report cost, so the comparison is in tokens. The files are in [`docs/results/codex/`](docs/results/codex/), and the full table is in [`analise.md`](docs/results/codex/analise.md).

| | A: no context | B: full AGENTS.md | C: OpenViking | D: lean AGENTS.md |
|---|---|---|---|---|
| Rounds that passed in the end | 3 of 3 | 3 of 3 | 3 of 3 | 3 of 3 |
| Passed without a correction | 0 of 3 | 3 of 3 | 0 of 3 | 3 of 3 |
| Conventions followed (of 15) | 3 (3–4) | 14 (14–14) | 3 (3–4) | 15 (15–15) |
| Tokens, with cache reads (thousands) | 874 (806–1,707) | 1,178 (567–1,775) | 1,531 (1,466–1,923) | 1,050 (523–1,332) |
| Tokens to first delivery (thousands) | 722 (669–1,231) | 1,178 (567–1,775) | 1,105 (990–1,204) | 1,050 (523–1,332) |
| Tool calls | 27 (26–39) | 21 (14–29) | 29 (24–35) | 24 (14–24) |

![Tokens and conventions per scenario in Codex, one dot per round](docs/results/codex/comparativo.svg)

- **`AGENTS.md` worked with both agents.** B and D passed on the first try and followed 14 and 15 conventions.
- **OpenViking gave the same result as no context.** C followed 3 or 4 conventions and needed a correction in all three rounds, for the same reason as A: the changed constructor.
- **The agent didn't open a single document.** The plugin injected the summaries, but the ones in the first prompt didn't include the conventions, errors or metrics. Claude Code went to get what was missing, and Codex didn't. Details are in [`docs/evidence/04-codex-nao-abriu-o-contexto.md`](docs/evidence/04-codex-nao-abriu-o-contexto.md) (in Portuguese).
- **Tokens don't separate the scenarios.** Rounds of the same scenario varied by up to three times, and all the ranges overlap.

So H2 wasn't confirmed here either. For H1, B used more tokens than A in the median (35% in total), but it passed on the first try in all three rounds, against none for A.

## Stage 2: large context

Stage 1 left two questions: whether a larger context would favor OpenViking, and whether the failure in Codex came from the tool or from the agent's lack of initiative. So I repeated the experiment with the same task and two changes:

- **The context went from 13.8 KB to 200 KB.** The [`etapa-2/contexto/`](etapa-2/contexto/) folder joins the order-service documentation with that of five other public projects of mine.
- **Scenario E was added**, with OpenViking and [a short `AGENTS.md`](etapa-2/agents-openviking.md) telling the agent to consult it before writing code. Scenario A was dropped, because it doesn't depend on the context size.

The number of rounds (5 per scenario in each agent, 40 in total) and the criteria were written in the [spec](specs/contexto-grande/spec.md) (in Portuguese) before running:

| Hypothesis | Criterion | Result |
|---|---|---|
| **H3:** OpenViking costs less than the full `AGENTS.md`, without losing quality | cost at least 20% lower, separate ranges, 14 conventions or more (Claude Code) | **Confirmed:** 55% lower, separate ranges, 15 conventions |
| **H4:** an instruction fixes the lack of initiative | every E round with 12 conventions or more, range separate from C (Codex) | **Confirmed:** 15 in every E round, 4 in every C round |
| **H5:** the lean file is still the cheapest with the same quality | D's cost lower than C's and E's, 14 conventions or more (Claude Code) | **Confirmed:** US$ 0.71, against 0.88 and 0.85, with 15 conventions |
| **H6:** text that doesn't serve the task hurts the full file | B's conventions at 12 or fewer | **Not confirmed:** 15 in Claude Code and 14 in Codex |

### Claude Code

20 rounds. Median, with the minimum and maximum in parentheses. The full table is in [`analise.md`](docs/results/etapa-2/claude/analise.md).

| | B: full AGENTS.md | C: OpenViking | D: lean AGENTS.md | E: OpenViking + instruction |
|---|---|---|---|---|
| Passed without a correction | 5 of 5 | 5 of 5 | 5 of 5 | 5 of 5 |
| Conventions followed (of 15) | 15 (14–15) | 15 (14–15) | 15 (15–15) | 15 (15–15) |
| Cost per round (US$) | 1.95 (1.73–2.11) | 0.88 (0.87–0.91) | 0.71 (0.59–0.79) | 0.85 (0.81–0.89) |
| Tokens, with cache reads (thousands) | 3,427 (3,205–4,321) | 1,410 (1,368–1,589) | 1,157 (884–1,425) | 1,372 (1,197–1,397) |
| Tool calls | 76 (58–96) | 64 (62–79) | 68 (51–80) | 59 (53–66) |

![Cost, tokens and conventions per scenario in stage 2, one dot per round](docs/results/etapa-2/claude/comparativo.svg)

### Codex

20 rounds. The full table is in [`analise.md`](docs/results/etapa-2/codex/analise.md).

| | B: full AGENTS.md | C: OpenViking | D: lean AGENTS.md | E: OpenViking + instruction |
|---|---|---|---|---|
| Rounds that passed in the end | 5 of 5 | 4 of 5 | 5 of 5 | 5 of 5 |
| Passed without a correction | 5 of 5 | 0 of 5 | 5 of 5 | 5 of 5 |
| Conventions followed (of 15) | 14 (13–15) | 4 (4–4) | 15 (15–15) | 15 (15–15) |
| Tokens, with cache reads (thousands) | 5,075 (2,393–6,205) | 1,260 (922–3,704) | 1,032 (855–1,208) | 1,807 (978–3,561) |
| Tool calls | 32 (17–46) | 32 (22–53) | 20 (18–25) | 26 (18–39) |

![Tokens and conventions per scenario in Codex in stage 2, one dot per round](docs/results/etapa-2/codex/comparativo.svg)

### What changed from stage 1

- **Context size weighed on cost and hardly on quality.** The full `AGENTS.md` went from US$ 0.74 to US$ 1.95 per round in Claude Code, and still followed 14 or 15 conventions.
- **OpenViking saved by leaving the other projects out.** In the 10 rounds of C and E, Claude Code read the 14 order-service files on the server and none from the other five projects.
- **In Codex, the instruction changed the whole result.** Without it, no OpenViking calls and 4 conventions. With it, 2 to 4 calls per round and 15 conventions. Details in [`docs/evidence/05-instrucao-e-contexto-grande.md`](docs/evidence/05-instrucao-e-contexto-grande.md) (in Portuguese).
- **The lean file stayed ahead.** OpenViking with the instruction reached the same quality at a 19% higher cost, not counting the server.
- **Codex cuts `AGENTS.md` at 32 KiB without warning.** I raised the limit so that scenario B received everything. Anyone using the default with a large file loses the end of it.

Indexing the 200 KB took 823 s and about 388 thousand tokens in local models (241,515 in `qwen3.5:9b` and 146,092 in the embedding model).

## Stage 3: the same instruction with a plain folder

In stage 2, Claude Code used OpenViking to list a folder and read its files. A plain folder in the repository allows that too, so scenario F was added: the same 200 KB in `docs/projetos/` and [the same instruction](etapa-3/agents-docs.md), with the path changed. The criteria were written in the [spec](specs/docs-comum/spec.md) (in Portuguese) before running:

| Hypothesis | Criterion | Result |
|---|---|---|
| **H7:** the plain folder delivers the same quality | every F round passes without a correction and follows 14 conventions or more, in each agent | **Confirmed in both:** 5 of 5 in each, with 15 conventions in Claude Code and 14 to 15 in Codex |
| **H8:** the plain folder doesn't cost more than OpenViking | F's median cost up to US$ 0.93 (Claude Code) | **Confirmed, close to the limit:** US$ 0.91 |

| Claude Code | E: OpenViking + instruction | F: docs/ + instruction |
|---|---|---|
| Passed without a correction | 5 of 5 | 5 of 5 |
| Conventions followed (of 15) | 15 (15–15) | 15 (15–15) |
| Cost per round (US$) | 0.85 (0.81–0.89) | 0.91 (0.82–1.02) |
| Tokens, with cache reads (thousands) | 1,372 (1,197–1,397) | 1,290 (1,048–1,661) |
| Tool calls | 59 (53–66) | 115 (74–133) |

![Cost, tokens and conventions for scenarios B to F, one dot per round](docs/results/etapa-3/claude/comparativo.svg)

| Codex | E: OpenViking + instruction | F: docs/ + instruction |
|---|---|---|
| Passed without a correction | 5 of 5 | 5 of 5 |
| Conventions followed (of 15) | 15 (15–15) | 15 (14–15) |
| Tokens, with cache reads (thousands) | 1,807 (978–3,561) | 1,601 (1,102–2,758) |
| Tool calls | 26 (18–39) | 38 (18–40) |

![Tokens and conventions for scenarios B to F in Codex, one dot per round](docs/results/etapa-3/codex/comparativo.svg)

By the reading agreed in the spec, the gain of scenario E came from the instruction, and the server wasn't missed in this task. The E rounds are from stage 2, run on the same day with the same versions. The token difference in Codex is small next to the variation between rounds, so it can't be used. Details in [`docs/evidence/06-pasta-comum-no-lugar-do-servidor.md`](docs/evidence/06-pasta-comum-no-lugar-do-servidor.md) (in Portuguese).

## Conclusion

1. **Writing the conventions down pays off.** Without context, both agents delivered a correct API outside the project's architecture, and in 7 of 8 rounds they touched a constructor that already existed.
2. **A short `AGENTS.md` was the best choice in both stages.** It followed all 15 conventions in all 18 rounds, with the lowest median cost in Claude Code.
3. **OpenViking pays off against loading everything, when there is a lot to load.** With 200 KB, it cost less than half of the full `AGENTS.md` in Claude Code. With 13.8 KB, the saving didn't show up.
4. **A plain folder did the same as the server.** With the same instruction, the files in `docs/` gave the same quality in both agents, at a similar cost in Claude Code, with no server or models to maintain.
5. **If you use OpenViking, write in `AGENTS.md` where it is and when to consult it.** Without that, Codex ignored the server in all 8 rounds.

## Limits of the study

- **It is a case study.** One task, one small project, two agents, 5 rounds per scenario (3 in Codex in stage 1). There is no statistical test, only a description of what was measured.
- **The task is easy for the model.** 81 of the 82 rounds reached 18 of 18, so acceptance hardly separates the scenarios. A harder task may give a different result.
- **The context was written for this experiment.** The `contexto/` folder, the spec and the tests were written with AI help and reviewed by the author before the rounds. The conventions measured are the ones in the context, which favors B, C and D. In a real project, documentation is usually larger and more outdated.
- **Scenario B in stage 2 is an extreme.** Few people put the documentation of six projects in a single `AGENTS.md`, and that favors H3.
- **The projects share the same author.** Some conventions coincide between them, which may have helped scenario B.
- **The lean summary was written for this project.** Keeping one per project has a cost, which was not measured.
- **In stage 2, several rounds shared the machine.** The time of each one is not comparable.
- **Some conventions pass without merit.** A few rules forbid something A never tried to use, so 4 to 6 in A doesn't mean the agent discovered those conventions.
- **The OpenViking summaries contain errors.** They were generated by a small local model (`qwen3.5:9b`). A better model may change what the agent decides to open.
- **C and E use retrieval only.** Automatic memory capture was off, so that one round couldn't teach the next. Memory between sessions and context shared by a team were not measured.
- **The cost covers only the agent.** Indexing, the machine and server maintenance are not in the dollar figures. Indexing was measured separately, in time and in local model tokens.
- **The server is local, but the agents aren't.** Indexing and search ran on the machine, and the retrieved excerpts went to the Claude Code and Codex models, in the cloud. Running OpenViking locally doesn't guarantee that the documentation stays on the machine.
- **Cache weighs on the token total.** Most tokens are cache reads, which cost far less. That is why cost and tokens are shown separately.
- **Codex couldn't commit.** Its sandbox doesn't allow writing to the `.git` folder. This applied to every scenario, and the evaluation reads the files, not the commit.
- **Versions change fast.** The numbers hold for the versions in [Stack](#stack).

## What would give more confidence

Repeating the same rounds helps little. Given the measured variation, it would take about 30 rounds per scenario to tell B from C in tokens in Claude Code (a rough estimate, for an 80% chance of seeing a difference of that size). And that would only confirm a difference of about 8%, which is unlikely to change a decision.

What helps is varying the conditions. Stages 2 and 3 did that with the context size, the instruction and the plain folder. Still missing, in this order:

1. **A second, harder task.** In this one almost everyone reached 18 of 18.
2. **Real documentation of a large project**, where not even the agent knows in advance which folder to open.

## When OpenViking may pay off

- **A lot of documentation and no summary at hand.** This is what stage 2 measured: against loading everything, it cost less than half in Claude Code.
- **Context shared between projects or agents.** A server avoids keeping a copy in every repository. This lab didn't measure that maintenance.
- **Memory between sessions.** This is the part of OpenViking that was off here.

In those situations, keep the instruction in `AGENTS.md` and check that the agent really fetches the context. For a project like order-service, the result points to the simplest option: a short `AGENTS.md` with only what the agent can't find out from the code.

## Stack

- Claude Code 2.1.358 with `claude-sonnet-5-6`, non-interactive (`claude -p`)
- Codex CLI 0.180.0 with `gpt-6-luna`, for the replication
- [mattpocock/skills](https://github.com/mattpocock/skills) (commit `49dd158`), with the spec implementation flow
- OpenViking 0.6.0 on WSL, with the plugin at commit `a5b735a`, and local models on Ollama: `qwen3-embedding:0.6b` and `qwen3.5:9b`
- Node.js 22 or newer for the scripts, with no dependencies
- Java 25, Gradle, JUnit and ArchUnit 1.4.2 for the evaluation

The OpenViking server is licensed under AGPLv3 and the plugins under Apache-2.0. Neither is in this repository: `setup.mjs` downloads the pinned versions.

## Structure

```text
openviking-context-lab/
├── contexto/         # the project context: architecture, conventions, errors, metrics, tests, ADRs
├── cenarios/         # the prompt, the same for all, and the lean AGENTS.md of scenario D
├── avaliacao/        # hidden tests (acceptance, regression, conventions) and the control solutions
├── openviking/       # server configuration
├── etapa-2/          # large context and the instruction of scenario E, with its own freeze
├── etapa-3/          # instruction of scenario F; uses the stage 2 context
├── scripts/          # setup, freezing, rounds, evaluation and analysis; tests in scripts/test/
├── specs/            # spec and tasks of the experiment (Spec-Driven Development, see AGENTS.md)
├── docs/             # the task spec, results of each round, CSV, evidence, timeline
└── congelado.json    # fingerprint of everything that defines the experiment
```

`congelado.json` stores the hash of `contexto/`, `cenarios/`, `avaliacao/`, `openviking/` and the task spec, along with versions and parameters. The script refuses to run if anything changed after freezing, so no round is compared with another made under different conditions.

## How to run

Prerequisites: Windows 11 with WSL (Ubuntu), Git, Node.js 22+, JDK 25, Ollama, and Claude Code already logged in. Codex is optional. The 20 Claude Code rounds cost the equivalent of US$ 15.77 at API prices in stage 1 and US$ 21.65 in stage 2, with about one hour of agent time in each. The 5 rounds of stage 3 cost US$ 4.55.

```bash
node scripts/setup.mjs claude             # skills and plugin, at the pinned versions
node scripts/setup.mjs openviking         # Ollama models and the server on WSL
node scripts/validate-evaluation.mjs      # proves the evaluation tells right from wrong (~1 min)
node scripts/freeze.mjs                   # freezes the inputs
node scripts/openviking.mjs load          # starts the server and indexes the contexto/ folder

node scripts/run-study.mjs --phase piloto      # pilot: 1 round per scenario, doesn't count
node scripts/run-study.mjs --phase principal   # 20 rounds
node scripts/run-study.mjs --phase principal --agent codex --parallel 3   # replication: 12 rounds
node scripts/first-delivery.mjs                # re-evaluates the first deliveries that failed (--agent codex for the replication)
node scripts/analyze.mjs                       # analise.md, comparativo.svg and the CSV
node scripts/openviking.mjs down
```

For stages 2 and 3, the commands are the same with `ETAPA=2` or `ETAPA=3` in front, and `--rounds 5` for Codex as well. Stage 3 doesn't use OpenViking. `node scripts/build-context.mjs` rebuilds the large context from the pinned commits.

**Every command can be repeated.** A finished round is skipped, and one interrupted halfway starts over. If the plan's usage limit runs out, the script stops with exit code 2, and the same command continues later. In this repository the 82 rounds are already done, so `--phase principal` spends nothing; use `--redo` to run them again.

`run-study.mjs` options:
- `--phase`: `piloto` (pilot) or `principal` (main).
- `--agent` (default `claude`): `claude` or `codex`.
- `--rounds` (default 5 for Claude Code and 3 for Codex): rounds per scenario.
- `--only C-3`: a single round.
- `--parallel` (default 1): rounds at the same time.
- `--redo`: runs finished rounds again.
- `--dry-run`: shows what is left, without running.

Environment variables:
- `ETAPA` (default `1`): `2` uses the large context and writes to `docs/results/etapa-2/`; `3` puts that context in a repository folder and writes to `docs/results/etapa-3/`.
- `RUNS_DIR` (default `D:/ov-runs` on Windows): where the working folders go. It must be outside this repository, because agents read the `AGENTS.md` of parent folders.
- `LAB_JAVA_HOME`: path to JDK 25, if it isn't in `~/.jdks`.
- `OV_DISTRO` (default `Ubuntu`): the WSL distribution.

For Codex, run `node scripts/setup.mjs codex`, log in, approve the plugin hooks in `/hooks` (with the `CODEX_HOME` the script prints) and use `--agent codex`.

Files of each round, in `docs/results/<agent>/<phase>/<scenario>-<n>/` (in stage 2, `docs/results/etapa-2/...`):
- `round.json`: cost, tokens, calls, evaluations of each delivery, and versions.
- `solucao.patch`: the code delivered in the end.
- `solucao-passo-<n>.patch`: the delivery that failed, when there was a correction.

## Tests

```bash
node --test scripts/test/*.test.mjs     # transcript parsing, calculations, plan, freezing
node scripts/validate-evaluation.mjs    # evaluation against the baseline and two control solutions
```

The validation runs the hidden tests on three known codebases: the project without the change (0 of 18 in acceptance and 0 of 15 in conventions), a solution that follows the context (18 and 15), and one that works but ignores the conventions (18 and 0).

**Method errors fixed:** the first analysis counted the cost of corrected rounds twice and put A at US$ 1.68. Claude Code reports the cumulative total when a session is resumed, and the script now subtracts what had already been counted. This and the other errors are in [`docs/evidence/03-erros-de-medicao.md`](docs/evidence/03-erros-de-medicao.md) (in Portuguese).

## License

[MIT](LICENSE). OpenViking and its plugins have their own licenses, listed in [Stack](#stack).
