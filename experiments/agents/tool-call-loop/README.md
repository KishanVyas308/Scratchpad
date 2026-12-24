# ReAct Tool-Call Loop

A minimal Markdown-only experiment demonstrating that Scratchpad automatically discovers documentation and source-code experiments alongside interactive HTML labs.

## Loop Structure

1. **Plan:** Model selects either a final answer or a tool invocation.
2. **Execute:** Sandbox runs the requested tool deterministically with strict argument validation.
3. **Observe:** Tool result is appended to the message history.
4. **Terminate:** Stop when the model emits a final response or reaches `max_steps`.
