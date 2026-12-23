# Implementer Dispatch Template

Use this template when dispatching an implementer subagent. The `implementer`
agent carries the process rules, the self-review and the report contract. Do
not repeat them here.

```
subagent:
  subagent_type: "implementer"
  description: "Implement Task N: [task name]"
  prompt: |
    You are implementing Task N: [task name]

    Work directory: [WORK_DIR]
    Branch: [BRANCH]

    Read your task brief first — it is your requirements, with the exact
    values to use verbatim: [BRIEF_FILE]

    ## Context

    [Scene-setting: where this fits, dependencies, architectural context,
    interfaces and decisions from earlier tasks, your resolution of any
    ambiguity in the brief]

    Tests that failed before this work: [BASELINE_FAILURES]

    Principles that bind this work: [PRINCIPLES]

    Write your full report to: [REPORT_FILE]
```

**Placeholders:**
- `[WORK_DIR]` — REQUIRED: absolute path of the checkout that holds the branch
- `[BRANCH]` — REQUIRED: the branch the implementer must find there
- `[BRIEF_FILE]` — REQUIRED: the path `bash scripts/task-brief PLAN_FILE N` printed
- `[BASELINE_FAILURES]` — the names from the ledger's `Baseline:` line, or "none"
- `[REPORT_FILE]` — REQUIRED: `…/task-N-report.md`, beside the brief (see below
  for a dispatch with no brief)
- `[PRINCIPLES]` — REQUIRED: principle skill ids. For a task, copy the
  brief's **Principles** field. For a fix wave or a rework from review, pick
  them for the findings. A finding that removes a concept always adds
  `principle-subtract-before-you-add` and
  `principle-migrate-callers-then-delete-legacy-apis`. Never "none".

**Fix wave after the final review, a failed closing check, or changes from the
cleanup pass:** use the same template. Replace the brief line with "Your
requirements are these findings:" and the complete list, name the plan path as
background, and fill `[PRINCIPLES]` for the fixes. The report
file is `final-fix-report.md`, `closing-fix-report.md` or `cleanup-report.md`
in the plan's workspace.

**Resume (questions, fix-loop rounds 1-3):** call `SendMessage` with
the recorded `agentId` and a message
that holds only the answer or the open findings verbatim, plus the covering
test files.

**After the call:** write the ledger line, then send one line of text with no tool call. That ends your turn, and the result starts your next one.

**Implementer returns:** status (DONE | DONE_WITH_CONCERNS | BLOCKED |
NEEDS_CONTEXT), commits, a one-line test summary, concerns, the report path.
