# claude

Global Claude Code config. The repo is `~/.claude` itself; a whitelist `.gitignore` keeps runtime state out.

- `CLAUDE.md`: relative symlink to `~/.config/opencode/AGENTS.md`, so Claude Code and OpenCode share one rule file. Needs [opencode-config](https://github.com/dzannotti/opencode-config) cloned at `~/.config/opencode`.
- `skills/`, `agents/`: the superpowers and pstack ports from opencode-config, with tool names changed for Claude Code (`Skill`, `Agent`, `SendMessage`, `AskUserQuestion`, `Bash`, `Read`, `Write`, `Edit`). Licenses are in `THIRD_PARTY.md`.
- `hooks/`: `bash-guard.ts` and `tmp-guard.ts` (PreToolUse, block and explain), `superpowers-bootstrap.sh` (SessionStart, injects `using-superpowers`). Needs `bun` and `jq`. Test with `bun test` in `hooks/`.
- `statusline.sh`: model, context gauge, branch, diff stats. Needs `jq`.

## Install

```bash
git clone git@github.com:dzannotti/opencode-config.git ~/.config/opencode
git clone git@github.com:dzannotti/claude.git ~/.claude
```

If `~/.claude` already exists, run `git init`, add the remote, `git fetch`, then `git reset origin/main` and `git checkout -- .` in it.
