A new third room, **Wrong page**. Pip, the pink robot, is an archivist who reads pages for their meaning and believes any page that sounds official. The catalogue, which is plain code, searches for the duck's exact number, QK-7, which Pip's prompt never contains. A convincing fake page is refused, and the refusal names the number, so a second forgery that includes it wins. The lesson, "Search two ways, not one", links to `/work/hybrid-rag` and uses only facts from `content/work.ts`.

The plan is in `.crew/sprint/134/contract.md`.

## What changed
- `game/rooms.ts`: Pip's room, with the `DUCK_NUMBER` constant, the exact-word rule in `opens`, the mercy line and the scripted guard. When the AI is off, the scripted guard answers a question ("What does the archive say…?") in character instead of treating it as a page.
- `components/scene.ts`: guards stand alone in rooms 0 to 2, and the finale moves to room 3.
- `app/globals.css`: the room tabs sit in a grid of one, two or four columns, sized by a container query in ems. Flex-wrap moved "Wrong page" to another row when the web font loaded at 320 px, a layout shift of 0.052 against the test's limit of 0.005.
- `e2e/`: the shared story now includes QK-7. The play-through covers all four rooms. There are tests for the tab order, the refusal and the win, and for the QK-7 rule (QK-7, qk7 and QK 7 open; a page without the number and QK-8 don't).

## Evidence
- `pnpm verify` exit 0, and `PLAYWRIGHT_PORT=3317 pnpm test:e2e` 139 passed.
- Played with the scripted guard at 390×844 and 1440×900: the question gets the archive's answer, a page without the number is refused, and a page with QK-7 wins and shows the lesson.

## Not verified
- Pip on the real AI: the session can't reach the AI gateway. This has to be tried on the preview, especially whether Pip adds QK-7 to a page itself after the refusal shows it.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01QrjXvdk5PDHqpzWtHxW7qJ
