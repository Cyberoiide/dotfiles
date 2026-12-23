@RTK.md

## Linear: tickets you create while working on a ticket

When you create a Linear ticket while working on another ticket (a follow-up, a bug you found, a piece split out), make it a sub-ticket of the ticket you are working on: set its parent (`parentId`) to that ticket. Don't use "related" for this. Docket draws the family tree from parent links only.

## T3 threads: one ticket per thread

A T3 thread works on one ticket, and its title starts with that ticket's ID. A ticket can have several threads. A thread never has two tickets.

- Never rename a thread to another ticket's ID. Docket finds a ticket's threads by the ID in the title, so a rename moves the whole thread, old work included, under the wrong ticket.
- Work that needs another ticket goes into a new T3 thread: create the ticket (as a sub-ticket, see above), then start a thread for it with `t3_thread_launch`, with the new ID at the start of its title and a message that says what to do.

## Subagents in magpie threads

When the `runner`, `executor`, `senior` and `reviewer` subagents exist (magpie threads; `editor` and `runner` in video threads), hand work to them, never to `general-purpose`: it runs on your own, most expensive model. Never pass `model` to the Agent tool: it replaces the subagent's tier. Hand out any step bigger than a few tool calls. In magpie threads, `~/.claude/hooks/lead-subagent-guard.sh` refuses any other subagent type (`general-purpose`, `Plan`, `fork`, plugin agents) and any `model` field.
