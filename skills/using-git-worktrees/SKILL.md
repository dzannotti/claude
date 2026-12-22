---
name: using-git-worktrees
description: Use when starting feature work, before executing an implementation plan, or when the current checkout holds changes that are not yours or is shared with another session
---

# Using Git Worktrees

## Overview

Ensure work happens on its own branch, in a checkout that nobody else is changing. A branch in place is the default. A git worktree is for a checkout that is dirty or shared.

**Core principle:** Detect existing isolation first. Then branch in place. Create a worktree only when the checkout holds changes that are not yours, or another session uses it.

A small edit outside a plan stays on the current branch, `main` included. This skill is for features and plans.

Both are reversible, so do not ask for permission. If your human partner or CLAUDE.md declares a preference (always a worktree, never a worktree, a directory), follow it.

**Announce at start:** "I'm using the using-git-worktrees skill to set up the branch for this work."

## Step 0: Detect Existing Isolation

**Before creating anything, check if you are already in an isolated workspace.** If an earlier step of this work already made a worktree (you reported its path, or `git worktree list` shows its branch), that path is the work directory: run every command below there, not in your session's directory.

```bash
git rev-parse --path-format=absolute --git-dir --git-common-dir --show-toplevel
git branch --show-current
git rev-parse --verify HEAD 2>/dev/null || echo unborn
```

The output is, in order: git dir, common dir, top level (`<project-root>`), branch (no line when HEAD is detached), HEAD commit.

**Submodule guard:** Before concluding "already in a worktree," verify you are not in a submodule. If this prints a path, you are in a submodule, not a worktree. Treat it as a normal repo:

```bash
git rev-parse --show-superproject-working-tree 2>/dev/null
```

**If git dir and common dir differ (and not a submodule):** You are already in a linked worktree. Do NOT create another worktree.
- On a branch for this work: report "Already in isolated workspace at `<path>` on branch `<name>`" and skip to Step 2.
- Detached HEAD, main or master: create the branch there with `git switch -c <branch>`, then go to Step 2.

**If they are the same (or in a submodule):** You are in a normal repo checkout. Go to Step 1.

## Step 1: Create the Branch

```bash
git status --porcelain
```

"Yours" means that you made the change in this session, or an earlier run of this same work made it. If you cannot tell, it is not yours.

| Checkout | Action |
|----------|--------|
| Holds changes that are not yours, or another session uses it | Worktree (Step 1b) |
| Already on the branch for this work | Stay on it, skip to Step 2 |
| Clean, or only your own changes | Branch in place (Step 1a) |

You know that another session uses the checkout when your human partner said so, or when files change that you did not touch.

Note the branch you start from. It is the base branch that finishing-a-development-branch needs.

### 1a. Branch in Place (default)

```bash
git switch -c <branch>
```

Your own uncommitted changes, such as a new spec or plan, move to the new branch. Go to Step 2.

### 1b. Git Worktree

Leave the changes you found exactly as they are. Do not commit, stash, move or restore them. The worktree starts at HEAD, so no uncommitted file is in it. If your own spec or plan is in `docs/superpowers/`, copy that folder, its
`.gitignore` included, to the same path in the worktree. Never commit it.

#### Directory Selection

Follow this priority order. Explicit user preference always beats observed filesystem state.

1. **Check your instructions for a declared worktree directory preference.** If the user has already specified one, use it without asking.

2. **Check for an existing project-local worktree directory** at `<project-root>`: `.worktrees` (preferred) or `worktrees`. If found, use it. If both exist, `.worktrees` wins.

3. **If there is no other guidance available**, default to `.worktrees/` at the project root.

#### Safety Verification (project-local directories only)

Skip this check if the selected directory is outside the repository (for example, an external path declared in your instructions — `git check-ignore` exits 128 outside the repository).

**MUST verify a project-local directory is ignored before creating the worktree** (substitute the project-local directory selected above if it is not `.worktrees`):

```bash
git -C "<project-root>" check-ignore -q ".worktrees/"
```

**If NOT ignored (exit 1):** Add it to the repository's local exclude file, then run the check again. Do not edit and commit `.gitignore` here: this checkout is not yours to commit in.

```bash
printf '%s\n' '.worktrees/' >> "$(git rev-parse --path-format=absolute --git-path info/exclude)"
```

**Why critical:** Prevents accidentally committing worktree contents to repository.

#### Create the Worktree

```bash
git worktree add "<project-root>/.worktrees/<branch>" -b "<branch>"
```

If it fails, read the error and fix the cause. Do not fall back to the dirty or shared checkout.

Do not use Claude Code's own worktree tools (`EnterWorktree`, `isolation: "worktree"`). finishing-a-development-branch does not know their folders and does not clean them up.

### Work in the Right Directory

The **work directory** is `<project-root>` for a branch in place, and the new path for a worktree. Creating a worktree does not move your session, and a subagent starts in your session's directory, not in the worktree.

- `Bash`: run git as `git -C <work directory>` and give every other command absolute paths.
- `Read`, `Write`, `Edit`, `Glob`, `Grep`: use absolute paths below the work directory.
- `Agent`: every prompt names the absolute work directory and the branch. Tell the agent to run git as `git -C <work directory>` and give every other command absolute paths, and to check `git branch --show-current` before its first edit.

## Step 2: Project Setup

**If brainstorming or writing-plans sent you here,** stop now. Report the work directory, the branch and the base branch, and go back to that skill. The executor loads this skill again and runs Steps 2 and 3.

A new worktree always needs setup. For a branch in place, run it only when dependencies are missing.

Auto-detect and run appropriate setup in the work directory:

```bash
# Node.js
if [ -f package.json ]; then npm install; fi

# Rust
if [ -f Cargo.toml ]; then cargo build; fi

# Python
if [ -f requirements.txt ]; then pip install -r requirements.txt; fi
if [ -f poetry.lock ] || grep -q '\[tool\.poetry\]' pyproject.toml 2>/dev/null; then poetry install; fi

# Go
if [ -f go.mod ]; then go mod download; fi
```

## Step 3: Record the Baseline

Run the project's tests in the work directory before the first change:

```bash
# Use project-appropriate command
npm test / cargo test / pytest / go test ./...
```

**If tests fail:** Record the name of each failing test, in the ledger when there is one and in the report below. Then continue, without a question. Later checks compare against this list. If the suite does not start at all, fix the setup first.

**If tests pass:** Report ready.

### Report

```
Working in <full-path> on branch <name>, from <base-branch>
Baseline: <N> tests, <M> failures <names>
Ready to implement <feature-name>
```

## Quick Reference

| Situation | Action |
|-----------|--------|
| Already in linked worktree | Skip creation (Step 0) |
| Linked worktree, detached HEAD | `git switch -c <branch>` there |
| In a submodule | Treat as normal repo (Step 0 guard) |
| Already on the branch for this work | Stay on it |
| Clean checkout | Branch in place (Step 1a) |
| Only your own uncommitted changes | Branch in place, they move with you |
| Changes that are not yours | Worktree (Step 1b), leave the changes alone |
| Another session uses this checkout | Worktree (Step 1b) |
| `.worktrees/` exists | Use it (verify ignored) |
| `worktrees/` exists | Use it (verify ignored) |
| Both exist | Use `.worktrees/` |
| Neither exists | Check CLAUDE.md, then default `.worktrees/` |
| Directory not ignored | Add to the local exclude file |
| Tests fail during baseline | Record the names + continue |
| No package.json/Cargo.toml | Skip dependency install |
| Plan touches multiple repos | Run these steps in each repo, same branch name |

## Common Rationalizations

| Excuse | Reality |
|--------|---------|
| "I'm obviously not in a worktree — no need to check" | Run Step 0. A session started in a worktree and submodules both fool eyeballing; the detection commands settle it. |
| "A worktree is always the safer choice" | On a clean checkout it protects nothing. It adds a second install, and your session and every subagent still start in the old directory, so a commit can land on the wrong branch. |
| "The uncommitted changes look small, so I can branch in place" | They are not yours. A branch in place takes them along and mixes them into your commits. Use a worktree. |
| "I'll stash their changes to get a clean checkout" | A stash hides someone's work from them. Leave the files alone and use a worktree. |
| "I should ask before I create a branch or a worktree" | Both are reversible. Choose by the table in Step 1, report the choice, continue. |
| "The worktree directory is surely ignored already" | Run `git check-ignore`. An unignored worktree directory commits the whole tree into the repo. |
| "Any directory name works" | Explicit instructions beat an existing project-local directory, which beats the `.worktrees/` default. |
| "The workspace is fresh — baseline tests can wait" | Without a recorded baseline every later failure is ambiguous. Run the tests now. |
