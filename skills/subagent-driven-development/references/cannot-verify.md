# "Cannot Verify From Diff" Items and Named Tests

Part of subagent-driven-development.

The task reviewer may report "⚠️ Cannot verify from diff" items — requirements
that live in unchanged code or span tasks. These do not block the rest of the
review, but you must resolve each one yourself before marking the task
complete: you hold the plan and cross-task context the reviewer
lacks. If you confirm an item is a real gap, treat it as a failed spec
review — it enters the fix loop with the other findings.

A reviewer cannot run tests. When it names one under "Tests for the Controller
to Run", run it yourself in the work directory, with the output redirected to
a file in the workspace, and read the tail. If the result shows the defect, it
is an Important finding and enters the fix loop. If not, ledger one line:
`Task <N>: reviewer's doubt <doubt> — <command> → <result>`. Run only the test
it named, never a wider suite.
