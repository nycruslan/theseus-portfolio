## Sprint 109: since your visit (Fd)

**Goal (from the roadmap):** a returning visitor's replay, marks and sentence count from their last visit.
**Size:** M. Pixel (the chunk), Forge (the line and `data-merged`), Probe (checks first), Iris (the words, and a read).

**Contract:** `.crew/sprint/109/contract.md`. Results follow the build.

### Owner's pick: may the browser keep one number so the site can say "since your last visit"
- [ ] Yes: it stores the newest sprint the visitor was shown (`theseus:seen`), with no identity and no request (Recommended)
- [ ] No: no storage, and every visit gets the dated "since 30 Nov" sentence

This pick was first asked on #186 and is unanswered, so this PR builds the recommendation. Ticking "No" removes Fd whole.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01QrjXvcuVQZnduYZzWosGeC
