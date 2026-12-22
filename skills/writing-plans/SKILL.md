---
name: writing-plans
description: Use when you have a spec or requirements for a multi-step task, before touching code
---

# Writing Plans

## Overview

Write implementation plans for an engineer who has not seen this codebase or this spec. Assume they write idiomatic code in the project's language once they know the exact interface and the exact test, and that they will make a reasonable choice wherever the plan leaves one open. What they cannot know is what you decided: which files, which names and signatures, which values from the spec, which tests prove each task. Document those. Give them the whole plan as bite-sized tasks. DRY. YAGNI. TDD. Frequent commits.

**Announce at start:** "I'm using the writing-plans skill to create the implementation plan."

**Branch first:** The plan goes on the branch for this work, next to the spec, never on main or master. Run `git branch --show-current` before you write it. If it prints `main` or `master`, load the `using-git-worktrees` skill and make the branch now.

**Save plans to:** `docs/superpowers/plans/YYYY-MM-DD-<feature-name>.md`. The
plan is local: never commit it. Before the first write, make the folder
ignore itself: `mkdir -p "<work dir>/docs/superpowers/plans" && { [ -e "<work dir>/docs/superpowers/.gitignore" ] || printf '*\n' > "<work dir>/docs/superpowers/.gitignore"; }`.
- (User preferences for plan location override this default)

## Scope Check

If the spec covers multiple independent subsystems, it should have been broken into sub-project specs during brainstorming. If it wasn't, break this into separate plans — one per subsystem — and say so. Each plan should produce working, testable software on its own.

## File Structure

Before defining tasks, map out which files will be created or modified and what each one is responsible for. This is where decomposition decisions get locked in.

- Design units with clear boundaries and well-defined interfaces. Each file should have one clear responsibility.
- You reason best about code you can hold in context at once, and your edits are more reliable when files are focused. Prefer smaller, focused files over large ones that do too much.
- Files that change together should live together. Split by responsibility, not by technical layer.
- In existing codebases, follow established patterns. If the codebase uses large files, don't unilaterally restructure - but if a file you're modifying has grown unwieldy, including a split in the plan is reasonable.
- Read the repo's lint, compiler and package configuration before locking file layout. A planned file that violates a gate changes now; split classes into one file each when lint limits classes per file.
- Pair every implementation file with its test file beside it (`foo.ts` and `foo.test.ts`). A split implementation splits its tests with it.

Name the core types before the files. Load `principle-foundational-thinking`, and `principle-model-the-domain` when the feature has state or many branches.

This structure informs the task decomposition. Each task should produce self-contained changes that make sense independently.

## Task Right-Sizing

A task is the smallest unit that carries its own test cycle and is worth a
fresh reviewer's gate. When drawing task boundaries: fold setup,
configuration, scaffolding, and documentation steps into the task whose
deliverable needs them; split only where a reviewer could meaningfully
reject one task while approving its neighbor. Each task ends with an
independently testable deliverable.

Put removals before additions. A run of similar edits is one task that
writes and runs a script (`principle-build-the-lever`). A migration moves
every internal caller and deletes the old API in the same plan
(`principle-migrate-callers-then-delete-legacy-apis`).

## Step Granularity

**Each step is one action with a checkable result:**
- "Write the failing test" - step
- "Run it to make sure it fails" - step
- "Implement the minimal code to make the test pass" - step
- "Run the tests and make sure they pass" - step
- "Commit" - step

## Plan Document Header

**Every plan MUST start with this header:**

```markdown
# [Feature Name] Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: load `subagent-driven-development` (default) or `executing-plans` (inline) with the `Skill` tool to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** [One sentence describing what this builds]

**Architecture:** [2-3 sentences about approach]

**Tech Stack:** [Key technologies/libraries]

**Spec:** [path to the spec/design doc this plan implements — the plan
argues from the spec, so the spec travels with it; executors read both]

## Global Constraints

[The spec's project-wide requirements — version floors, dependency limits,
naming and copy rules, platform requirements — one line each, with exact
values copied verbatim from the spec. Every task's requirements implicitly
include this section.]

## Review Focus

[The five input classes or failure modes the spec implies but no task's
tests exercise that are most likely to bite a person using this software
— one line each, naming the input or condition and the behavior a
reasonable person would expect, most likely first. The spec is a vision
document: it says what the software must do, not everything it will
meet, and its silence on an input is not permission for that input to
break the program. Write the list here, once, with the spec in front of
you. Then, for each line, add the test that pins it to the task that
owns the code, in that task's own step style.]

---
```

## Task Structure

````markdown
### Task N: [Component Name]

**Files:**
- Create: `exact/path/to/file.py`
- Modify: `exact/path/to/existing.py`
- Test: `tests/exact/path/to/test.py`

**Interfaces:**
- Consumes: [what this task uses from earlier tasks — exact signatures]
- Produces: [what later tasks rely on — exact function names, parameter
  and return types. A task's implementer sees only their own task; this
  block is how they learn the names and types neighboring tasks use.]

**Principles:** [1 to 4 `principle-` skill ids that bind this task, each
with the reason in a few words; "none" for mechanical work. The
implementer and the reviewers load these.]

- [ ] **Step 1: Write the failing test**

```python
def test_specific_behavior():
    result = function(input)
    assert result == expected
```

- [ ] **Step 2: Run test to verify it fails**

Run: `pytest tests/path/test.py::test_name -v`
Expected: FAIL with "function not defined"

- [ ] **Step 3: Implement `function(input: InputType) -> ResultType` in `exact/path/to/file.py`**

One line on the approach when the signature and the test leave a choice
(which library call, which data structure); a code block only for an
algorithm they do not determine.

- [ ] **Step 4: Run test to verify it passes**

Run: `pytest tests/path/test.py::test_name -v`
Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add tests/path/test.py src/path/file.py
git commit -m "add specific feature"
```
````

## Closing Section

End every plan with `## Prove It Works`, after the last task: the commands
that run the finished feature as its user would, and an `Expected:` line
for each. A test suite run does not count. For a bug fix, use the original
failing case. A file that only the proof needs goes in the plan's workspace,
`.superpowers/sdd/<plan file name without .md>/`: it is git-ignored, and the
executor deletes it. The shell guard blocks `/tmp`.

```markdown
## Prove It Works

Run: `./bin/export --format csv sample.db .superpowers/sdd/2026-01-31-export/sample.csv`
Expected: prints `42 rows written`, and the file has 43 lines
```

## What a Step Contains

A step is done when the implementer can write exactly one reasonable thing
from it. That is the whole requirement: unambiguous, not complete. Each kind
of step carries what makes it unambiguous and nothing more:

- **A test step:** the test's name and its assertions, as code, with the
  spec's exact values in them.
- **A code step:** the exact signature (name, parameters, return type), the
  file it lives in, and the specific values the spec pins. The implementer
  writes the body. A body appears only for an algorithm the signature and
  tests do not determine, or for exact copy the spec fixes.
- **A verification step:** the command to run and the output that means it
  passed.
- **A reference to another task:** that task's Interfaces block says what
  to use; the plan does not repeat that task's code.

A plan is the set of decisions the implementer cannot make alone. A plan
longer than the code it describes has written the code instead. Lines that
decide nothing ("TBD", "handle edge cases", "add appropriate validation",
"write tests for the above", a type or function no task defines) are the
opposite failure, and the self-review catches both.

## Self-Review

After writing the complete plan, look at the spec with fresh eyes and check the plan against it. This is a checklist you run yourself — not a subagent dispatch.

**1. Spec coverage:** Skim each section/requirement in the spec. Can you point to a task that implements it? List any gaps.

**2. Step scan:** Every step must let the implementer write exactly one reasonable thing, and no step may carry more than that: a line that decides nothing is a gap, a function body the signature and tests already determine is a transcript. Fix both.

**3. Type consistency:** Do the types, method signatures, and property names you used in later tasks match what you defined in earlier tasks? A function called `clearLayers()` in Task 3 but `clearFullLayers()` in Task 7 is a bug.

**4. Review Focus:** For each input class or failure mode the spec implies, is there a task whose tests exercise it? The five uncovered ones most likely to bite a person go in the Review Focus section, and each line there gets its test added to the owning task. An empty section means you checked and found none, not that you skipped the check.

**5. Proportion:** Compare the plan's length to the spec's. A plan several times longer than the spec it implements is a transcript of the program, not a plan. If code blocks are most of the document, replace bodies with signatures, test names and assertions, and check that each step is still unambiguous.

**6. Principles:** Does each task name the principles that bind it, and does the plan follow them?

**7. Proof:** Does the plan end with `## Prove It Works`, and do its commands run the feature itself, not its tests?

**8. Repo gates and test placement:** Does every planned file respect the repo's lint, compiler and package gates? Does every implementation file have its test file beside it, including files split from another file?

If you find issues, fix them inline. No need to re-review — just fix and move on. If you find a spec requirement with no task, add the task.

## Execution Handoff

The approved design was the only approval gate. Do not ask for a review of
the plan, and do not ask which method to use. After saving and
self-reviewing the plan:

1. Leave the plan uncommitted: `docs/superpowers/` ignores itself.
2. Read the request again. If your human partner asked only for a design or a plan, or said not to write code yet, their limit wins over this skill: give the plan path, name the method you would use, and stop. Load no execution skill and skip the steps below. If not, continue.
3. Pick the method. If your human partner already named one, use it. Otherwise:
   - **Subagent-driven** (default) - A fresh subagent implements each task and a fresh reviewer checks it before the next one starts, then a whole-branch review at the end. Most thorough; costs a fresh context per task and per review.
   - **Inline** - For a small plan, or tasks so tightly coupled that each needs the context of the one before it. You implement every task yourself in this session, then one fresh reviewer checks the whole branch. Cheapest and fastest; no independent review until the end.
4. Say this, with one reason from the plan (how many tasks there are, how much they depend on each other's interfaces, what a shipped mistake would cost):

   **"Plan saved to `docs/superpowers/plans/<filename>.md`. I'm using <method>, because <reason>. Starting now. Stop me if you want a change."**
5. Start in the same turn. Do not end your turn to wait for an answer.

**If Subagent-driven:**
- **REQUIRED SUB-SKILL:** Use subagent-driven-development

**If Inline:**
- **REQUIRED SUB-SKILL:** Use executing-plans
