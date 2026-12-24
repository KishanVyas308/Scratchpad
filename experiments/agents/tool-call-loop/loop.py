from dataclasses import dataclass
from typing import Callable, Any

@dataclass
class ToolCall:
    name: str
    args: dict[str, Any]

def run_agent_loop(
    prompt: str,
    model_step: Callable[[list[dict]], ToolCall | str],
    tools: dict[str, Callable[..., Any]],
    max_steps: int = 8,
) -> str:
    history = [{"role": "user", "content": prompt}]
    for _ in range(max_steps):
        action = model_step(history)
        if isinstance(action, str):
            return action
        result = tools[action.name](**action.args)
        history.append({"role": "tool", "name": action.name, "content": str(result)})
    raise RuntimeError("Exceeded max_steps without final answer")
