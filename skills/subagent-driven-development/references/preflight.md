# The Pre-flight Scan

Part of subagent-driven-development. Run it once, before
dispatching Task 1.

Before dispatching Task 1, scan the plan once for conflicts, writing down
what you checked as you check it:

- tasks that contradict each other or the plan's Global Constraints
- anything the plan explicitly mandates that the review rubric treats as a
  defect (a test that asserts nothing, a third copy of a logic block)
- a task that breaks a principle its own **Principles** field names
- a planned file layout that conflicts with repo gates (lint, compiler or
  package configuration) or repo conventions, such as test files beside
  implementations
- a task that splits an implementation file without splitting its tests beside
  the new file

The scan's output is a table, not a verdict. One row for every pair of tasks
that share a file or an interface: the two tasks, what one produces against
what the other consumes, and what you found. One row for every task: whether
its own text agrees with itself — the tests it specifies against the code it
specifies, the files it creates against the files it later touches. One row for
every planned implementation file: its test file beside it and any repo gate
that forbids the planned layout. One row for
every requirement of the spec: the sentence, the plan code that meets it, and
one input that the sentence covers and that code gets wrong, or "none". Such an
input has one ruling only: "the spec wins, Task N must handle <input>". Write it
in the dispatch of Task N as a requirement that replaces the plan's code. "The scan
is clean" without those rows is not a scan you ran.

Write the table to the ledger. Rule on everything you find before execution
begins — each finding against the plan text that mandates it — and record
each ruling in the ledger. If the scan is clean, proceed without comment.
Rule on each conflict it surfaces — the spec is the binding authority, the
plan is its argument — record the ruling beside its row, and dispatch
Task 1. The review loop remains the net for conflicts that only emerge from
implementation.
