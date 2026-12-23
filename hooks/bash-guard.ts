const SANDBOX = ".local";

interface Parsed {
  raw: string;
  outside: string;
}

interface Finding {
  name: string;
  reason: string;
}

type Rule = (cmd: Parsed) => string | undefined;

const COMMAND_WORD =
  "(?:^|(?<=[|;&\\x60\\n\\x28]))\\s*(?:(?:sudo|env|time|nohup|command)\\s+)*(?:\\w+=\\S+\\s+)*";
const TAIL = String.raw`(?=\s|$|[|;&(])`;

function wordRe(body: string): RegExp {
  return new RegExp(COMMAND_WORD + body + TAIL);
}

const GIT_COMMIT = wordRe("git(?:\\s+-\\S+)*\\s+commit");
const GIT_HISTORY_REWRITE = new RegExp(
  COMMAND_WORD +
    String.raw`git(?:\s+-C\s+\S+|\s+-\S+)*\s+` +
    String.raw`(?:reset\b[^|;&\n]*?(?:--(?:soft|hard|mixed|keep|merge)\b|\s(?:HEAD|@)[~^])` +
    String.raw`|rebase\b[^|;&\n]*?(?:\s-i\b|--interactive\b|--autosquash\b)` +
    String.raw`|commit\b[^|;&\n]*?--amend\b` +
    String.raw`|push\b[^|;&\n]*?(?:\s-f\b|--force(?:-with-lease|-if-includes)?\b|\s\+\S))`,
);

const ATTRIBUTION = [
  /\bco[-\s]?author\w*[-\s]by\s*:/i,
  /generated\s+(?:with|using)\s+\[?(?:claude|chatgpt|openai|cursor|copilot|codex)/i,
  /🤖/,
  /\bnoreply@(?:anthropic|openai)\.com\b/i,
];

const TMP_ROOT = "(?:/private/(?:tmp|var)|/var/private|/tmp)";
const TMP_WRITE = new RegExp("(?:^|[\\s\"'\\x60>=|(])(" + TMP_ROOT + "(?:/[^\\s\"';|)]*)?(?![\\w.]))");
const TMP_ROOT_ONLY = new RegExp("^" + TMP_ROOT);

const RULES: { name: string; test: Rule }[] = [
  {
    name: "attribution",
    test: (cmd) => {
      for (const pattern of ATTRIBUTION) {
        const match = cmd.raw.match(pattern);
        if (match) {
          return `BLOCKED: command contains forbidden attribution text ${JSON.stringify(match[0])}. Write the commit message or PR body about the change only. Do NOT add attribution lines.`;
        }
      }
      return undefined;
    },
  },

  {
    name: "commit-message-format",
    test: (cmd) => {
      if (!GIT_COMMIT.test(cmd.raw) || !/<<-?["']?\w/.test(cmd.raw)) return undefined;
      return `BLOCKED: do not use a heredoc or $(cat <<EOF) in a git commit message. Use plain \`git commit -m "text"\` instead. For a multiline message, use multiple -m flags. git joins each -m with a blank line.`;
    },
  },

  {
    name: "cat-reads",
    test: (cmd) => {
      const operands = commandOperands(cmd.outside, "cat");
      if (operands === undefined || operands.length === 0) return undefined;
      return `BLOCKED: do not use cat to read files. Use the Read tool instead. It supports line numbers and offset/limit for large files, and reads images, PDFs, and notebooks.`;
    },
  },

  {
    name: "interactive-commit",
    test: (cmd) => {
      for (const segment of cmd.outside.split(/[|;&\n]+/)) {
        if (!GIT_COMMIT.test(segment)) continue;
        const flags = segment.split(/\s+/).filter(interactiveFlag);
        if (flags.length > 0) {
          return `BLOCKED: git commit ${flags.join(" ")} is interactive. It opens an editor, and the agent cannot answer prompts. Use \`git commit -m "text"\` instead.`;
        }
      }
      return undefined;
    },
  },

  {
    name: "tmp-write",
    test: (cmd) => {
      const match = cmd.raw.match(TMP_WRITE);
      if (!match) return undefined;
      const path = match[1];
      const root = path.match(TMP_ROOT_ONLY)![0];
      const retry = path.replace(root, SANDBOX);
      return `BLOCKED: do not write to ${root} via bash. Use ${SANDBOX} instead. The ${SANDBOX} folder is git-ignored and keeps temp files within the project. Replace ${root} with ${SANDBOX} in the path and use the Write tool. Rewritten: ${retry}. Do NOT try workarounds like mkdir, touch, tee, or redirects to ${root}.`;
    },
  },

  {
    name: "destructive-find",
    test: (cmd) => {
      if (!wordRe("find").test(cmd.outside)) return undefined;
      const match = cmd.outside.match(
        /-exec(?:dir)?\s+(?:[\w.]+\/)*(?:rm|rmdir|unlink|shred)\b|-(?:\w+-)?delete\b/,
      );
      if (!match) return undefined;
      return `BLOCKED: find with ${match[0].trim()} is destructive. Print the matching paths first, then delete the verified list with one explicit command.`;
    },
  },

  {
    name: "python-for-json",
    test: (cmd) => {
      if (!wordRe(String.raw`python(?:3(?:\.\d+)?)?`).test(cmd.outside)) return undefined;
      if (!/-c\b(?!-\w)|-m\s+json\b/.test(cmd.outside)) return undefined;
      if (!/\bjson\b/i.test(cmd.raw)) return undefined;
      return `BLOCKED: do not parse JSON with an inline python script. Use jq instead.`;
    },
  },

  {
    name: "process-substitution",
    test: (cmd) => {
      if (!/[<>]\s*\(/.test(cmd.outside)) return undefined;
      return `BLOCKED: process substitution <(...) and >(...) is not allowed. Simpler alternatives: pipe the command directly, or write the input file with the Write tool to ${SANDBOX} and reference it by path.`;
    },
  },

  {
    name: "cd-chained-with-git",
    test: (cmd) => {
      if (!wordRe("cd").test(cmd.outside) || !wordRe("git").test(cmd.outside)) return undefined;
      return `BLOCKED: do not chain \`cd <path>\` and git. Bash cwd persists across Bash tool calls, so the cd silently misroutes every later git command in this session. Use an explicit repo instead: \`git -C /abs/path <subcommand>\`. This keeps the target repo explicit and leaves cwd untouched.`;
    },
  },
  {
    name: "history-rewrite",
    test: (cmd) => {
      const match = cmd.outside.match(GIT_HISTORY_REWRITE);
      if (!match) return undefined;
      return `BLOCKED: \`${match[0].trim()}\` rewrites git history. Make a new commit instead. If your human partner asked for this rewrite, ask them to run it themselves with \`! <command>\`.`;
    },
  },
];

function interactiveFlag(token: string): boolean {
  if (/^--(?:interactive|patch|edit)$/.test(token)) return true;
  const short = token.match(/^-(\w+)$/);
  return short !== null && /[ipe]/.test(short[1]);
}

function commandOperands(view: string, name: string): string[] | undefined {
  const match = wordRe(name).exec(view);
  if (!match) return undefined;
  const rest = view.slice(match.index + match[0].length).split(/[|;&\n]/)[0];
  return rest
    .trim()
    .split(/\s+/)
    .filter((token) => token !== "" && token !== "-" && !token.startsWith("-") && !token.startsWith("<"));
}

export function inspectCommand(raw: string): Finding[] {
  const cmd: Parsed = {
    raw,
    outside: raw.replace(/"(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|\\./g, " "),
  };
  return RULES.map(({ name, test }): Finding | undefined => {
    const reason = test(cmd);
    return reason === undefined ? undefined : { name, reason };
  }).filter((finding): finding is Finding => finding !== undefined);
}

if (import.meta.main) {
  const input = await Bun.stdin.json();
  const raw = String(input?.tool_input?.command ?? "");
  const findings = raw.trim() ? inspectCommand(raw) : [];
  if (findings.length > 0) {
    console.error(findings.map((finding) => finding.reason).join("\n"));
    process.exit(2);
  }
}
