# Code Reviewer Dispatch Template

Use this template when dispatching a code reviewer subagent. The
`code-reviewer` agent carries the checklist, the calibration and the output
format. Do not repeat them here.

**Purpose:** Review completed work against requirements and code quality standards before it cascades into more work.

```
subagent:
  subagent_type: "code-reviewer"
  description: "Review code changes"
  prompt: |
    ## What Was Implemented

    [DESCRIPTION]

    ## Requirements / Plan

    [PLAN_OR_REQUIREMENTS]

    ## Git Range to Review

    **Work directory:** [WORK_DIR]
    **Base:** [BASE_SHA]
    **Head:** [HEAD_SHA]
    **Diff file:** [DIFF_FILE]

    ## Review Focus

    [REVIEW_FOCUS]

    ## Decisions Already Made

    [LEDGER]
```

**Placeholders:**
- `[DESCRIPTION]` — brief summary of what was built, and the evidence that the feature itself ran (command and output)
- `[PLAN_OR_REQUIREMENTS]` — what it should do (plan and spec file paths, task text, or requirements), and, when there is no plan, the principle skill ids that bound the work
- `[WORK_DIR]` — absolute path of the checkout that holds the branch
- `[BASE_SHA]` — starting commit
- `[HEAD_SHA]` — ending commit, or `WORKTREE` (the diff file then also holds uncommitted work)
- `[DIFF_FILE]` — the path that `review-package` printed
- `[REVIEW_FOCUS]` — the plan's Review Focus section verbatim; delete the heading if there is none
- `[LEDGER]` — the ledger path, with a pointer to its `Ruling:`, parked and deferred-minor lines; delete the heading if there is none

**After the call:** send one line of text with no tool call. That ends your turn, and the result starts your next one.

**Reviewer returns:** Strengths, Issues (Critical / Important / Minor), Recommendations, Tests to Run, Declined to Judge, Assessment
