# Scoped Re-Review Dispatch Template

Use this template when dispatching a re-review after a fix round. The
re-reviewer verifies the findings were addressed and checks the fix diff for
new breakage. It is not a fresh review — the full review already happened.
The `fix-reviewer` agent carries the scope rules and the output format. Do not
repeat them here.

**Purpose:** Verify each finding from the previous review was addressed, and
that the fix itself broke nothing.

```
subagent:
  subagent_type: "fix-reviewer"
  description: "Re-review Task N fix round R"
  prompt: |
    You are re-reviewing fix round R of Task N: [task name]

    Work directory: [WORK_DIR]

    ## The Task

    Read the task brief: [BRIEF_FILE]

    ## The Findings Under Verification

    [FINDINGS]

    ## The Fix

    Read the implementer's report (fix reports are appended at the end):
    [REPORT_FILE]

    **Fix base:** [FIX_BASE_SHA] (the head the previous review saw)
    **Head:** [HEAD_SHA]
    **Diff file:** [DIFF_FILE]
```

**Placeholders:**
- `[WORK_DIR]` — REQUIRED: absolute path of the checkout that holds the branch
- `[BRIEF_FILE]` — the task brief file (same file the implementer worked from);
  for the final review's fix wave, the plan file
- `[FINDINGS]` — the Critical/Important findings and spec gaps from the
  previous review, copied verbatim, one per bullet, plus each named test that
  showed a defect
- `[REPORT_FILE]` — the implementer's report file (fix reports appended); for
  the final review's fix wave, `final-fix-report.md`
- `[FIX_BASE_SHA]` — the head the previous review saw
- `[HEAD_SHA]` — current commit
- `[DIFF_FILE]` — the path `bash scripts/review-package PLAN_FILE FIX_BASE HEAD` printed
  (run by its absolute path, from the working tree you're executing in)

**After the call:** send one line of text with no tool call. That ends your turn, and the result starts your next one.

**Re-reviewer returns:** per-finding verdicts (ADDRESSED / NOT ADDRESSED),
new breakage in the fix diff, tests for the controller to run, out-of-scope
observations, and a round verdict.
