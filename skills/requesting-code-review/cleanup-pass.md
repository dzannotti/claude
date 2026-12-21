# Cleanup Pass

Run once per branch, after the last code change and before the code review. The main agent runs it.
A subagent never runs it, because step 2 dispatches one.

Scope: lines this branch added or changed, `git diff <merge-base>..HEAD` plus the working tree.
Leave older code, older comments and every test from the ledger's `Baseline:` line alone.

1. Load **deslop**. Apply it to the scope.
2. Load **no-comments**, also when you see no comment in the scope. It dispatches comment-sicko. After the
   dispatch, send one line of text with no tool call. That ends your turn, and its report starts your next one.
3. Only if the branch added or changed agent-facing prose (CLAUDE.md, skills, agents, architecture docs):
   load **no-prose** and run it on those files. Files under `docs/superpowers/` are out of scope: the
   executor and the reviewers read them.
4. Run the type check, the lint and the full test suite. If the pass changed code and there is a plan,
   run its `## Prove It Works` commands again. Commit only inside a plan, for
   finishing-a-development-branch or opening-a-pull-request, or if your human partner asked for a commit or a pull request: the cleaned files by path,
   as their own commit, with `cleanup pass` in the subject. In every other case leave the edits in the
   working tree, and do not touch the index.
5. Write the result line in the ledger, or in your message when there is no ledger. A pass without this
   line did not happen, and a line without steps 1 to 4 in this session is false. `<agentId>` is the
   id of the comment-sicko child from step 2: no child, no line. Edits made after a review are not a pass.
   `Cleanup pass: deslop <N edits>; comment-sicko <agentId>, <N> deletions; no-prose <result or "not needed">; checks <result>; commit <sha, "none", or "left in the working tree">`

Do not wait for approval in this pass. Record an open item in the same place.

Skip the pass when this branch already had one, and the only code commits after it fix review findings.
