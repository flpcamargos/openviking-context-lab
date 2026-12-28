// Monta etapa-2/contexto/: a documentação do order-service mais a de outros projetos públicos do autor, em commits fixos.
// Uso: node scripts/build-context.mjs. Pode ser repetido: o resultado é sempre o mesmo.
import { cpSync, mkdirSync, rmSync, statSync, writeFileSync } from "node:fs";
import path from "node:path";
import { ROOT, RUNS } from "./lib/config.mjs";
import { listFiles } from "./lib/freeze.mjs";
import { run } from "./lib/proc.mjs";

// Ficam de fora: AGENTS.md (daria ordens ao agente avaliado), listas de tarefas, rascunhos e traduções
const PROJECTS = {
  "kafka-partitioning-lab": ["e5b0e69d4ecc7fed3b4ba85c329b50e342102061", ["README.md", "CODING_STANDARDS.md", "docs/evidence", "specs/drain-quatro-bracos/spec.md"]],
  "context-aware-observability": ["cac671a044e6b81073e70e1a1bf5d3910780f606", ["README.md", "CODING_STANDARDS.md", "docs/architecture.md", "docs/adr"]],
  "context-aware-rate-limiting": ["0c67bbd3b85447c2c67a135e372bcdb9588e895f", ["README.pt-BR.md", "docs/architecture.md", "specs/01-admission.md"]],
  "payment-api": ["a0138991ce509c8a5643b37ad8d48577bc766254", ["README.md"]],
  "java-agent-starter": ["dc413288b88c212db3492d9624706347c87e4aa6", ["README.md", "CODING_STANDARDS.md", "docs/architecture.md"]],
};

const target = path.join(ROOT, "etapa-2", "contexto");
rmSync(target, { recursive: true, force: true });
cpSync(path.join(ROOT, "contexto"), path.join(target, "order-service"), { recursive: true });
for (const [name, [commit, wanted]] of Object.entries(PROJECTS)) {
  const mirror = path.join(RUNS, "cache", `${name}.git`);
  rmSync(mirror, { recursive: true, force: true });
  run("git", ["clone", "--quiet", "--bare", `https://github.com/flpcamargos/${name}.git`, mirror]);
  const files = run("git", ["-C", mirror, "ls-tree", "-r", "--name-only", commit, "--", ...wanted]).stdout.split("\n").filter((file) => file.endsWith(".md"));
  for (const file of files) {
    const out = path.join(target, name, file);
    mkdirSync(path.dirname(out), { recursive: true });
    writeFileSync(out, run("git", ["-C", mirror, "show", `${commit}:${file}`]).stdout.replaceAll("\r\n", "\n"));
  }
}
writeFileSync(path.join(target, "LEIA-ME.md"), `# Documentação dos projetos

Cada pasta é um projeto. As regras de um projeto valem só para ele.

| Pasta | Projeto |
|---|---|
| \`order-service\` | API de ordens de serviço |
| \`kafka-partitioning-lab\` | experimento de particionamento no Kafka |
| \`context-aware-observability\` | starter de correlation ID e contexto nos logs |
| \`context-aware-rate-limiting\` | limite de requisições com Bucket4j e Redis |
| \`payment-api\` | recebimento de pagamentos com outbox |
| \`java-agent-starter\` | modelo de projeto Java para trabalhar com agentes |
`);
const bytes = (dir) => listFiles(dir).reduce((sum, file) => sum + statSync(file).size, 0);
console.log(`${listFiles(target).length} arquivos, ${bytes(target)} bytes; order-service: ${bytes(path.join(target, "order-service"))}`);
