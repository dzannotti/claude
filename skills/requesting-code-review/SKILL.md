---
name: requesting-code-review
description: Use when completing tasks, implementing major features, or before merging to verify work meets requirements
---

# Requesting Code Review

Dispatch a code reviewer subagent to catch issues before they cascade. The reviewer gets precisely crafted context for evaluation — never your session's history.

**Core principle:** Review early, review often.

## When to Request Review

**Mandatory:**
- After completing major feature
- Before merge to main, and before a pull request

**Optional but valuable:**
- When stuck (fresh perspective)
- Before refactoring (baseline check)
- After fixing complex bug

**Executing a plan?** subagent-driven-development reviews each task with its own task reviewer, and both it and executing-plans end with one whole-branch review using [code-reviewer.md](code-reviewer.md). Follow their review steps; don't add a review of your own after each task.

## How to Request

**0. Clean the diff first.** Read [cleanup-pass.md](cleanup-pass.md) and do its steps now, before step 1: your next call is `Skill` with `skill: "deslop"`. Skip it only when the ledger or this session already holds its result line for this branch. Do not build the diff file before the result line exists.

**Commits.** When your human partner asked only for a review, change no commit and no index: no `git add`, `git commit`, `git stash` or `git restore`. Cleanup edits and fixes stay in the working tree. Inside a plan, finishing-a-development-branch or opening-a-pull-request, commit them by path.

**1. BASE and HEAD.** BASE is the merge base of the base branch and HEAD. Never `HEAD~1`: it drops all but the last commit. If the work is on the base branch itself, BASE is the commit before your first change. HEAD is the commit SHA when the work is committed, or the word `WORKTREE` when it is not (commits, staged, unstaged and untracked changes).

**2. Write the diff file.** Run subagent-driven-development's script by its absolute path, with `git -C <work directory>` in effect (pass the work directory as its repo argument). `-` stands for "no plan":
```bash
bash ../subagent-driven-development/scripts/review-package - <BASE> <HEAD>
```

It prints the path of a git-ignored file with the commit list, the uncommitted files, the stat summary and the full diff. It reads the files on disk through a temporary index and changes nothing. Do not read that file yourself.

**3. Dispatch code reviewer subagent:**

Call `Agent` with `subagent_type: "code-reviewer"`, filling the template at [code-reviewer.md](code-reviewer.md). Then send one line of text with no tool call. That ends your turn, and the result starts your next one.

**Placeholders:**
- `[DESCRIPTION]` - Brief summary of what you built
- `[PLAN_OR_REQUIREMENTS]` - What it should do, and the principle skill ids that bound the work
- `[WORK_DIR]` - Absolute path of the checkout that holds the branch
- `[BASE_SHA]` - Starting commit
- `[HEAD_SHA]` - Ending commit, or `WORKTREE`
- `[DIFF_FILE]` - The path that step 2 printed

**4. Act on feedback.** Load **receiving-code-review** before you change any code. Then:
- Run each test the reviewer names under "Tests to Run": it cannot run tests. A result that shows the defect is a finding
- Rule on each "Declined to Judge" line, and tell your human partner what you decided
- Fix Critical issues immediately
- Fix Important issues before proceeding
- Note Minor issues for later
- Push back if reviewer is wrong (with reasoning)
- When the review is closed, delete `.superpowers/sdd/no-plan/` in the work directory
- On the build path in using-superpowers, when the review is closed, load **finishing-a-development-branch** next. The work is done only when it is committed and the pull request step has run.

## Common Rationalizations

| Excuse | Reality |
|--------|---------|
| "I'll just review the diff myself instead of dispatching a reviewer" | You're the coordinator — reviewing the diff inline burns the context window you need to keep driving the work. Dispatch a reviewer subagent: the diff and the evaluation live in its context, and only the findings come back to you. |
| "The reviewer needs my whole session history to understand the change" | Hand it precisely crafted context, never your session's history. That keeps the reviewer on the work product, not your thought process. |

## Red Flags

**Never:**
- Skip review because "it's simple"
- Ignore Critical issues
- Proceed with unfixed Important issues
- Argue with valid technical feedback

**If reviewer wrong:**
- Push back with technical reasoning
- Show code/tests that prove it works
- Request clarification

See template at: [code-reviewer.md](code-reviewer.md)
