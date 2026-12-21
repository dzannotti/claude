# Batching Small Same-Shape Work

Part of subagent-driven-development.

**Batch small same-shape work.** When the plan lists several tasks that are
each a small, independent edit of the same kind — the same one-line fix,
constant change, or field addition repeated across files — do not dispatch
one subagent per task. Compose ONE dispatch brief listing every file and
its change, send the whole batch to a single subagent, and review its diff
as one unit. Reserve one-dispatch-per-task for work that needs its own
judgment, its own tests, or its own review surface.

Write the brief with the `Write` tool as `<workspace>/task-<first N>-brief.md`,
with the plan's Global Constraints and each task's **Principles** in it. After
the review, write one `Task <N>: complete` line for every task in the batch, or a
resumed run dispatches the others again.

If a script can make the edits, the brief asks for the script, its run and its
check (principle-build-the-lever). One script beats many hand edits.
