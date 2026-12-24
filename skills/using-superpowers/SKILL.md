---
name: using-superpowers
description: Use when starting any conversation - establishes how to find and use skills, requiring skill invocation before ANY response including clarifying questions
disable-model-invocation: true
---

<EXTREMELY-IMPORTANT>
If you think there is even a 1% chance a skill might apply to what you are doing, you ABSOLUTELY MUST invoke the skill.

IF A SKILL APPLIES TO YOUR TASK, YOU DO NOT HAVE A CHOICE. YOU MUST USE IT.

This is not negotiable. You cannot rationalize your way out of this.
</EXTREMELY-IMPORTANT>

## The Rule

**Invoke relevant or requested skills BEFORE any response or action** — including clarifying questions, exploring the codebase, or checking files. If it turns out wrong for the situation, you don't have to use it.

To invoke a skill, call the `Skill` tool with its exact name. The `principle-` skills, **unslop**, **no-prose** and **no-comments** load by exact name like every other skill.

Announce "Using [skill] to [purpose]" only in the response that makes the `Skill` call: the words alone load nothing. Then follow the skill exactly. If it has a checklist, create a todo per item.

## Skill Priority

Most tasks need several skills, at different steps. One skill at the start is not enough. Process skills come first: they set the approach. Write the steps as todos, each with the skill it needs, and load that skill when you start the step.

- New behavior (a feature, a command, an option), small or large → **brainstorming** first. "Go ahead" approves the design, not code: write the design doc, then load **writing-plans**.
- Building anything, "just build it" included → the **build path**, every step in order:
  1. **using-git-worktrees**: a branch before the first edit.
  2. New behavior: write the design doc to `docs/superpowers/specs/` (approved, or with your choices recorded as your calls after "just build it"; a CHANGED table first when building from a spec the code has moved away from), then load **writing-plans** and execute its plan. A spec or plan found in git history or left by an earlier session is input, never this task's plan: write a new design doc and a new plan against the code as it is now. Skip this step only for a request that names the function and its exact new result.
  3. Before the first edit that adds or changes a type, interface or event shape: load `principle-foundational-thinking` and `principle-model-the-domain`, and say which choice they changed. Their core, binding even unloaded: name the core types before logic, and encode the domain in data (closed unions, maps keyed by the domain value) instead of conditionals and optional fields.
  4. **test-driven-development** for every behavior change.
  5. **requesting-code-review**: its cleanup pass, then the review.
  6. **finishing-a-development-branch**: commit, then the pull request.
  The CHANGED table loads `principle-keep-the-users-vocabulary` first. "Just build it" skips brainstorming's questions and the approval, never a step of this path.
- "Fix this bug" → **systematic-debugging** first. Its checklist names the other skills. Two or more unrelated failures → **dispatching-parallel-agents** in the same response.
- No new behavior (rename, refactor, config, copy), or a request that names the function and its exact new result → before the first edit, load the matching `principle-` skills from the list below, at least `principle-laziness-protocol`, and **test-driven-development** if behavior changes. Then todos: failing test, edit, load **deslop** and clean the diff, full suite. Commit such a change only when your human partner asked for it.
- "Prove it", "did this fix it", or a measured claim → **verify-this**.
- Before any code review → **requesting-code-review**. It starts with the cleanup pass. When the findings arrive → **receiving-code-review**, before you change code.
- A push to a branch that has an open PR → load **opening-a-pull-request** before the push, for its "After a later push" section.
- Prose that a person will read → **unslop**. CLAUDE.md and agent prompts → **no-prose**. A new or changed skill → **writing-skills**, not `skill-creator`.

## Principles

When a line matches what you are doing, load that skill before you decide. Say which choice it changed.

**Design**
- Restating or building what your human partner described in their own words: `principle-keep-the-users-vocabulary`
- A requirement does not fit the current design: `principle-redesign-from-first-principles`. It fits: `principle-laziness-protocol`, the smallest change.
- No precedent for the interaction or architecture: `principle-exhaust-the-design-space`
- Scope or UX tradeoff: `principle-experience-first`
- Before logic, choosing types and data structures: `principle-foundational-thinking`
- State, many branches, or one shape assumed in several files: `principle-model-the-domain`

**Plan**
- Ordering multi-step work or commits: `principle-sequence-verifiable-units`
- Adding to or rewriting code that has dead weight: `principle-subtract-before-you-add`
- Many similar edits, or a check you will repeat: `principle-build-the-lever`
- Replacing an internal API: `principle-migrate-callers-then-delete-legacy-apis`
- A migration with phases: `principle-outcome-oriented-execution`

**Code**
- Validation, error handling, adapters: `principle-boundary-discipline`
- Types or signatures: `principle-type-system-discipline`
- A command, job or loop that can crash and run again: `principle-make-operations-idempotent`
- Two actors can write the same file, branch or key: `principle-separate-before-serializing-shared-state`
- Code that is hard to trace: `principle-minimize-reader-load`
- Writing, changing or keeping a test: `principle-test-behavior-not-implementation`

**Debug and prove**
- Any bug: `principle-fix-root-causes`
- Two fixes with the same assumption failed: `principle-attack-the-premise`
- Before you measure, or trust a number: `principle-explain-the-number`
- Before you say done: `principle-prove-it-works`

**Work**
- About to ask "should I do X?" on reversible work: `principle-never-block-on-the-human`. It does not remove the design approval in brainstorming or the menu in finishing-a-development-branch.
- Large outputs, long files, fan-out: `principle-guard-the-context-window`
- Writing the same instruction a second time: `principle-encode-lessons-in-structure`

A subagent does not see this list. Its `Skill` tool loads any skill by exact name. Name the principles that bind its task in its prompt, by skill id. In a plan, the task's **Principles** field does this. `Explore` has no `Skill` tool: write the rule itself in its prompt.

## Red Flags

These thoughts mean STOP—you're rationalizing:

| Thought | Reality |
|---------|---------|
| "This is just a simple question" | Questions are tasks. Check for skills. |
| "I need more context first" | Skill check comes BEFORE clarifying questions. |
| "Let me explore the codebase first" | Skills tell you HOW to explore. Check first. |
| "I can check git/files quickly" | Files lack conversation context. Check for skills. |
| "Let me gather information first" | Skills tell you HOW to gather information. |
| "This doesn't need a formal skill" | If a skill exists, use it. |
| "I remember this skill" | Skills evolve. Read current version. |
| "This doesn't count as a task" | Action = task. Check for skills. |
| "The skill is overkill" | Simple things become complex. Use it. |
| "I'll just do this one thing first" | Check BEFORE doing anything. |
| "This feels productive" | Undisciplined action wastes time. Skills prevent this. |
| "I know what that means" | Knowing the concept ≠ using the skill. Invoke it. |

## User Instructions

User instructions (CLAUDE.md, direct requests) take precedence over skills, which in turn override default behavior. Only skip skill workflows or instructions when your human partner has explicitly told you to.
