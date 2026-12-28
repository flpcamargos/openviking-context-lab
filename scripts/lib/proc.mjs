import { spawn, spawnSync } from "node:child_process";
import { renameSync, writeFileSync } from "node:fs";

export function run(command, args, options = {}) {
  const result = spawnSync(command, args, { encoding: "utf8", maxBuffer: 256 * 1024 * 1024, windowsHide: true, ...options });
  if (result.error) throw result.error;
  if (result.status !== 0 && !options.allowFailure) {
    throw new Error(`${command} ${args.join(" ")} saiu com ${result.status}:\n${(result.stderr || result.stdout || "").slice(-2000)}`);
  }
  return result;
}

/** Roda sem bloquear o processo, para duas rodadas poderem andar juntas. No timeout, encerra a árvore do processo. */
export function runAsync(command, args, { input, timeoutMs, onLine, ...options } = {}) {
  return new Promise((resolve, reject) => {
    const child = spawn(command, args, { windowsHide: true, stdio: ["pipe", "pipe", "pipe"], ...options });
    const out = [], err = [];
    let rest = "", timedOut = false;
    const timer = timeoutMs && setTimeout(() => { timedOut = true; killTree(child.pid); }, timeoutMs);
    child.stdout.setEncoding("utf8").on("data", (data) => {
      out.push(data);
      if (!onLine) return;
      const lines = (rest + data).split("\n");
      rest = lines.pop();
      lines.forEach(onLine);
    });
    child.stderr.setEncoding("utf8").on("data", (data) => err.push(data));
    child.on("error", reject);
    child.on("close", (status) => {
      clearTimeout(timer);
      resolve({ status, stdout: out.join(""), stderr: err.join(""), timedOut });
    });
    child.stdin.on("error", () => {});
    child.stdin.end(input ?? "");
  });
}

export function killTree(pid) {
  if (process.platform === "win32") spawnSync("taskkill", ["/PID", String(pid), "/T", "/F"], { windowsHide: true });
  else try { process.kill(pid, "SIGKILL"); } catch { /* já terminou */ }
}

/** Grava por renomeação: um arquivo interrompido no meio nunca parece pronto. */
export function writeAtomic(file, content) {
  writeFileSync(file + ".tmp", content);
  renameSync(file + ".tmp", file);
}
