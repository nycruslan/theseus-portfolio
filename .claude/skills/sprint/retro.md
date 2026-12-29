# The sprint's retro.json

Every sprint closes with `.crew/sprint/<n>/retro.json`. The repository is public and the Studio
reads it, so write it for a stranger.

```json
{
  "sprint": 5, "pr": 18, "goal": "…", "goalFrom": "roadmap", "size": "M", "outcome": "merged",
  "fixRounds": 0,
  "minutes": 24,
  "agents": [{ "role": "engineer", "model": "opus", "tokens": 182000, "minutes": 9 }],
  "lens": { "runs": 1, "tokens": 96000, "important": 0, "actedOn": 0, "nits": 2 },
  "wentWrong": [{ "what": "…", "evidence": "…" }],
  "proposals": [{ "change": "…", "moves": "…" }],
  "followUps": [{ "who": "Forge", "what": "…" }]
}
```

- `goal`: what a visitor can now do, in at most 78 characters.
- `goalFrom`: `owner` when the owner chose it, otherwise `roadmap`.
- `size`: `S` when you wrote the contract yourself, `M` when Quill did.
- `wentWrong`: at most three things, each with its evidence.
- `proposals`: changes to the crew's setup, for the owner. Never apply them.
