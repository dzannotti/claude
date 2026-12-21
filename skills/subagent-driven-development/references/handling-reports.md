# Handling a Report That Isn't DONE

Part of subagent-driven-development.

**DONE_WITH_CONCERNS:** The implementer completed the work but flagged doubts. Read the concerns before proceeding. If the concerns are about correctness or scope, address them before review. If they're observations (e.g., "this file is getting large"), note them and proceed to review.

**NEEDS_CONTEXT:** The implementer needs information that wasn't provided. Call `SendMessage` with the same `agentId` and the missing context.

**BLOCKED:** The implementer cannot complete the task. Assess the blocker:
1. If it's a context problem, provide more context and continue the same `agentId` with `SendMessage`
2. If the task requires more reasoning, make the missing decision yourself, ledger it as a ruling, and continue the same `agentId` with `SendMessage` with it
3. If the task is too large, break it into smaller pieces
4. If the plan itself is wrong, rule on the correction, ledger it, and continue with the ruling carried in the dispatch
5. If it reports the wrong branch, fix the work directory or the branch in the dispatch

**Never** ignore an escalation or force a retry without changes. If the implementer said it's stuck, something needs to change.
