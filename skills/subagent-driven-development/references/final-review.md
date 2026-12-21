# Final Review and Finish

Part of subagent-driven-development. Every task in the plan is
complete.

Before building the review package, finish the plan's own closing sections.
The last task's brief ends at the first plan-level heading after that task
(`task-brief` names it on stderr when it stops), so nothing from that heading
to the end of the plan was in any task brief. Read those sections in the plan
and run every check they name, comparing each `Expected:` line (dispatching a
fix subagent if a check fails) before starting the final review. Notes the
author wrote about writing or handing off the plan (self-review, execution
handoff) are not steps. `## Prove It Works` is always one of these sections;
keep its commands and output for your final message.

Then run the cleanup pass,
[cleanup-pass.md](../../requesting-code-review/cleanup-pass.md). Do not edit code
yourself: when comment-sicko has reported, send the changes that deslop and the
accepted `MUST KILL` flags call for to ONE `implementer` subagent. Tell it that
the uncommitted comment deletions in the work directory belong to this change,
and to commit everything with `cleanup pass` in the subject. If no code change is
needed, commit the deletions yourself. Build the final package after the cleanup
commit, so the reviewer reads the code that ships.

The final whole-branch review gets a package too: run
`bash scripts/review-package PLAN_FILE MERGE_BASE HEAD` by its absolute path,
from the working tree you're executing in (MERGE_BASE = the commit the
branch started from: `git merge-base <base-branch> HEAD`) and include the
printed path in the final review dispatch, so the final reviewer reads
one file instead of re-deriving the branch diff with git commands. Dispatch
the `code-reviewer` agent with requesting-code-review's
[code-reviewer.md](../../requesting-code-review/code-reviewer.md), with the
plan and spec paths and the plan's Review Focus section verbatim if it has
one. Point it at the ledger's deferred-minor and parked lines so it can triage
which must be fixed before merge.

Its "Declined to judge" list is yours: rule on every line and ledger it. If it
names a test to run, run it yourself; a result that shows the defect is a
finding.

If the final whole-branch review returns findings, dispatch ONE fix subagent
(agent `implementer`, with [implementer-prompt.md](../implementer-prompt.md))
with the complete findings list — not one fixer per finding.
Per-finding fixers each rebuild context and re-run suites; a real
session's final-review fix wave cost more than all its tasks combined.
Then run exactly one scoped re-review of the fix wave with the `fix-reviewer` agent
(`bash scripts/review-package PLAN_FILE FIX_BASE HEAD` by its absolute path,
from the working tree you're executing in, over the fix range,
[re-review-prompt.md](../re-review-prompt.md)).
If the fix wave changed behavior, run `## Prove It Works` again.
Adjudicate any residual findings as in the fix loop's breaker
(references/fix-loop.md): park with rulings, or rule on the load-bearing
ones and ledger what you decided. Only the four things that stop a running
plan (top of SKILL.md) stop you here. There is no second fix wave —
residual load-bearing findings surface to your human partner when
finishing-a-development-branch opens the PR or presents the options.

### Finish

Before you delete anything, collect every ledger line containing `Ruling:` —
preflight rulings, parked findings, breaker adjudications, all of them — into
your final message under "Rulings I made", in the order you made them, each
with what it costs if wrong, and every `minor (deferred)` line under
"Deferred minors". Both lists are exhaustive: if the ledger holds a
ruling, the list holds it. That list is the only place the decisions you
took on your human partner's behalf reach them — they read it and rework
whatever you got wrong. A ruling that dies with the workspace was a decision
made in secret.

Put the ledger's `Baseline:` failures in the same message by name, under
"Failed before this work". finishing-a-development-branch accepts only
failures that were recorded by name.

When the final whole-branch review is clean and its fixes are committed,
delete this plan's workspace (`rm -rf <workspace>`) — the git history is
the record now. Sibling directories belong to other plans; leave them
alone.

Use finishing-a-development-branch.
