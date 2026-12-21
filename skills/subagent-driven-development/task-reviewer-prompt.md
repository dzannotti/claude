# Task Reviewer Dispatch Template

Use this template when dispatching a task reviewer subagent. The reviewer
reads the task's diff once and returns two verdicts: spec compliance and
code quality. The `task-reviewer` agent carries the review method, the
calibration and the output format. Do not repeat them here.

**Purpose:** Verify one task's implementation matches its requirements (nothing
more, nothing less) and is well-built (clean, tested, maintainable)

```
subagent:
  subagent_type: "task-reviewer"
  description: "Review Task N (spec + quality)"
  prompt: |
    You are reviewing Task N: [task name]

    Work directory: [WORK_DIR]

    ## What Was Requested

    Read the task brief: [BRIEF_FILE]

    Global constraints from the spec/design that bind this task:
    [GLOBAL_CONSTRAINTS]

    ## What the Implementer Claims They Built

    Read the implementer's report: [REPORT_FILE]

    ## Diff Under Review

    **Base:** [BASE_SHA]
    **Head:** [HEAD_SHA]
    **Diff file:** [DIFF_FILE]
```

**Placeholders:**
- `[WORK_DIR]` — REQUIRED: absolute path of the checkout that holds the branch
- `[BRIEF_FILE]` — REQUIRED: the task brief file (`bash scripts/task-brief PLAN N`,
  run by its absolute path, from the working tree you're executing in,
  prints the path; same file the implementer worked from)
- `[GLOBAL_CONSTRAINTS]` — the binding requirements copied verbatim from
  the plan's Global Constraints section or the spec: exact values, formats,
  and stated relationships between components (not process rules — those
  are already in the agent)
- `[REPORT_FILE]` — REQUIRED: the file the implementer wrote its detailed
  report to
- `[BASE_SHA]` — commit before this task
- `[HEAD_SHA]` — current commit
- `[DIFF_FILE]` — REQUIRED: the path the controller wrote the review
  package to (`bash scripts/review-package PLAN_FILE BASE HEAD`, run by its
  absolute path, from the working tree you're executing in, prints the unique
  path it wrote; the package never enters the controller's context)

**After the call:** send one line of text with no tool call. That ends your turn, and the result starts your next one.

**Reviewer returns:** Spec Compliance verdict (✅/❌/⚠️), Strengths, Issues
(Critical/Important/Minor), Tests for the Controller to Run, Task quality
verdict
