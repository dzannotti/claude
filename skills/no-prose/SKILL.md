---
name: no-prose
description: "Use before a code review, when adding or changing CLAUDE.md, skills, agent prompts or architecture docs, or when agent instructions grow."
---

# No prose

Audit unstructured agent-facing text in scope, replace enforceable rules with executable code, types, lints, or tests, and keep only prose that changes what an agent does.

Scope defaults to the repository root, or to the directories and files the caller names. Files under `docs/superpowers/` are out of scope: the executor and the reviewers read them. They are
local and never committed. If `git ls-files docs/superpowers` prints a path, run
`git rm -r --cached --quiet docs/superpowers` (the files stay on disk), then make the folder ignore
itself with a `docs/superpowers/.gitignore` that holds `*`. Report each path you removed.

## 1. Inventory and classify

List every unstructured agent-facing file in scope, including `CLAUDE.md`, `.claude/skills/**`, `.claude/agents/**` (`skills/**` and `agents/**` in `~/.claude`), the files the `instructions` list in `opencode.json` loads, and architecture or spec docs. For multi-file audits, record each file's byte size and total bytes before and after edits. Classify each individual claim, not just whole files, into restates code or types, mechanically enforceable, or irreducible judgment call.

## 2. Enforce first and delete dead prose

Apply the **principle-encode-lessons-in-structure** skill before pruning any prose.

1. Delete claims that restate code, types, package scripts, or rules an existing linter or compiler check already enforces.
2. Convert remaining mechanically enforceable claims in scope into types, typed APIs, lints whose error messages name the replacement, or tests. Verify each new check fails on a real violation, then delete the replaced prose completely. Never leave duplicate prose beside the check.
3. Never delete an operational, runtime, or security rule based on a speculative sketch for code you did not inspect or edit. When to run something ("run the tests before you commit") is such a rule: a package script that can run it does not enforce it. That your global CLAUDE.md says the same is no reason to delete it: other people and agents read this repository without that file. Keep operational, risk, and policy guardrails until real enforcing code exists and passes verification.
4. Shrink always-on root files such as `CLAUDE.md` to concise survivors that checks cannot catch. Keep task-specific judgment calls in on-demand skills or path-scoped rules instead of moving them into always-on root files.

If zero prose survives Step 2, or if you are reviewing a single short file whose only survivors are concise unencodable operational or policy guardrails, stop here and reply concisely without byte-count ceremony.

## 3. Report

1. List each claim deleted, each claim turned into a check (with the check), and bytes before and after per file.
2. For each claim kept, name the wrong action an agent takes without it. Delete a claim for which you cannot name one, but not a rule that 2.3 protects.
