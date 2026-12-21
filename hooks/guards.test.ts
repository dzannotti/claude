import { describe, expect, test } from "bun:test";

const dir = import.meta.dir;

function runHook(script: string, payload: unknown) {
  const proc = Bun.spawnSync(["bun", `${dir}/${script}`], { stdin: Buffer.from(JSON.stringify(payload)) });
  return { code: proc.exitCode, stderr: proc.stderr.toString() };
}

describe("bash-guard hook", () => {
  const bash = (command: string) => runHook("bash-guard.ts", { tool_name: "Bash", tool_input: { command } });

  test("allows an ordinary command", () => {
    expect(bash("git -C /repo status")).toEqual({ code: 0, stderr: "" });
  });

  test("blocks with exit 2 and names the rule's fix on stderr", () => {
    const result = bash("echo hi > /tmp/x.txt");
    expect(result.code).toBe(2);
    expect(result.stderr).toContain(".local/x.txt");
  });

  test("ignores quoted message text for command rules", () => {
    expect(bash(`git commit -m "use cat file.txt to read"`).code).toBe(0);
  });

  test("blocks attribution trailers in commit messages", () => {
    expect(bash(`git commit -m "fix" -m "Co-Authored-By: Claude <noreply@anthropic.com>"`).code).toBe(2);
  });
});

describe("tmp-guard hook", () => {
  const write = (file_path: string, cwd = "/home/u/proj") =>
    runHook("tmp-guard.ts", { tool_name: "Write", cwd, tool_input: { file_path, content: "" } });

  test("allows a project path", () => {
    expect(write("/home/u/proj/.local/a.txt").code).toBe(0);
  });

  test("blocks /tmp and relative escapes into it", () => {
    expect(write("/tmp/a.txt").code).toBe(2);
    expect(write("../../../../tmp/a.txt").code).toBe(2);
  });
});

describe("superpowers-bootstrap hook", () => {
  test("injects the skill body without its frontmatter", () => {
    const proc = Bun.spawnSync(["bash", `${dir}/superpowers-bootstrap.sh`]);
    const out = JSON.parse(proc.stdout.toString());
    const ctx: string = out.hookSpecificOutput.additionalContext;
    expect(out.hookSpecificOutput.hookEventName).toBe("SessionStart");
    expect(ctx).toContain("<EXTREMELY_IMPORTANT>");
    expect(ctx).not.toContain("disable-model-invocation");
  });
});
