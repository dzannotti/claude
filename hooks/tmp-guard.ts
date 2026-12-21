import { homedir } from "node:os";
import { isAbsolute, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const GUARD_ROOTS = ["/tmp", "/private/tmp", "/private/var", "/var/private"];
const SANDBOX = ".local";

export function toolPath(raw: string, cwd: string): string {
  let p = raw.replace(/[\u00A0\u2000-\u200A\u202F\u205F\u3000]/g, " ").replace(/^@/, "");
  if (p === "~") p = homedir();
  else if (p.startsWith("~/")) p = resolve(homedir(), p.slice(2));
  else if (/^file:\/\//i.test(p)) p = fileURLToPath(p);
  return isAbsolute(p) ? resolve(p) : resolve(cwd, p);
}

export function checkWriteTarget(raw: string, cwd: string): string | undefined {
  const target = toolPath(raw, cwd);
  const root = GUARD_ROOTS.find((r) => target === r || target.startsWith(`${r}/`));
  if (root === undefined) return undefined;
  const retry = join(SANDBOX, target.slice(root.length).replace(/^\/+/, ""));
  return (
    `BLOCKED: do not write to ${root}. Use ${SANDBOX}/ instead. The ${SANDBOX} folder is git-ignored and keeps temp files within the project. ` +
    `Replace ${root} with ${SANDBOX} in the file path and retry (${retry}). Do NOT try workarounds like Bash, cat, echo, or redirects to ${root}`
  );
}

if (import.meta.main) {
  const input = await Bun.stdin.json();
  const raw = input?.tool_input?.file_path ?? input?.tool_input?.notebook_path;
  if (typeof raw === "string" && raw.trim() !== "") {
    const reason = checkWriteTarget(raw, input.cwd ?? process.cwd());
    if (reason !== undefined) {
      console.error(reason);
      process.exit(2);
    }
  }
}
