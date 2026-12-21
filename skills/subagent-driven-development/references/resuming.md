# Resuming From an Existing Ledger

Part of subagent-driven-development. This plan's workspace
already has a ledger at `<workspace>/progress.md`.

If the ledger's first line names your plan file, tasks with a `Task <N>:
complete` line are DONE — do not re-dispatch them; resume at the first
task without one. A task whose last line is a fix round is mid-loop:
resume the loop at the next round. A task whose last line is `dispatched` already
has an implementer: if its report file exists, handle the report; if not, resume
that `agentId` with `SendMessage`. Only the session that dispatched it can do that. In a new
session, dispatch a fresh implementer with the same brief, and tell it about the
commits after BASE and the uncommitted changes that the first one left. Never
run two at once. The line holds the BASE. Use the work directory and the branch
that hold those commits. A ledger whose first line names a
different plan file — or a stray ledger at the old flat path
`.superpowers/sdd/progress.md` — is another plan's progress: leave it in
place and start your own, fresh.
