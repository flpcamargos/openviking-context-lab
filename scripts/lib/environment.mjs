// O ambiente do agente e do Gradle: igual em todos os cenários, sem nada herdado da sessão de quem roda o script.
import { existsSync, mkdirSync, readdirSync } from "node:fs";
import { homedir } from "node:os";
import path from "node:path";
import { OV_URL, RUNS, TOOLS } from "./config.mjs";

export function findJdk25() {
  if (process.env.LAB_JAVA_HOME) return process.env.LAB_JAVA_HOME;
  const dir = path.join(homedir(), ".jdks");
  const jdk = existsSync(dir) && readdirSync(dir).filter((name) => /^[^.].*25\./.test(name)).sort().at(-1);
  return jdk ? path.join(dir, jdk) : process.env.JAVA_HOME;
}

export function baseEnv({ gradleDaemon = true } = {}) {
  const env = Object.fromEntries(Object.entries(process.env)
    .filter(([key]) => !/^(CLAUDE|ANTHROPIC|OPENVIKING|CODEX|AI_AGENT)/i.test(key)));
  // Pasta temporária curta e fora do AppData: o Java não abre o socket local na pasta virtualizada de um app do Windows
  const tmp = path.join(RUNS, "tmp");
  mkdirSync(tmp, { recursive: true });
  const jdk = findJdk25();
  const pathKey = Object.keys(env).find((key) => key.toUpperCase() === "PATH") ?? "PATH";
  const bin = [path.join(TOOLS, "node"), jdk && path.join(jdk, "bin")].filter(Boolean).join(path.delimiter);
  // Daemons só do estudo: um que nasceu em outro lugar pode não ter permissão na pasta da rodada
  const gradle = gradleDaemon ? `-Dorg.gradle.daemon.registry.base=${RUNS}/gradle-daemon` : "-Dorg.gradle.daemon=false";
  return { ...env, TEMP: tmp, TMP: tmp, GRADLE_OPTS: gradle, ...(jdk && { JAVA_HOME: jdk }), [pathKey]: `${bin}${path.delimiter}${env[pathKey]}` };
}

/** Só recuperação: sem captura, para uma rodada não ensinar a seguinte. O estado fica numa pasta da própria rodada. */
export function openVikingEnv(stateDir) {
  return {
    OPENVIKING_URL: OV_URL,
    OPENVIKING_CREDENTIAL_SOURCE: "env",
    OPENVIKING_HOME: stateDir,
    OPENVIKING_AUTO_CAPTURE: "false",
    OPENVIKING_RECALL_COMPRESS: "off",
    OPENVIKING_WORKSPACE_PEER: "0",
    OPENVIKING_DEBUG: "1",
    OPENVIKING_DEBUG_LOG: path.join(stateDir, "hooks.log"),
  };
}
