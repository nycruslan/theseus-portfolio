# Links in small text

Moved from MEMORY.md in sprint 86 for room; each line is a lesson with its sprint.

- Inline links in 13 px text on a 19.5 px line: the site's one ring (2 px at a 2 px offset) around a `py-1` 24 px box reaches 6.25 px into the lines around it, so it touches the next word, sits on `/`'s table rule and strikes wrapped lines; e2e locks that ring on /crew and /'s live links, so a fix is an invariant Probe rewrites, not a builder tweak (sprint 48 review).
- Hold a short inline link whole with `white-space: nowrap` once a 1 px sweep shows it never adds a line: split, "his / rules" (408 to 439) and "Ruslan / Shulga's rules" (390, 1024) left fragments under 24 px and two rings (sprint 48 review).
- A 44 px target for a link in wrapping small text: link the whole line as an inline-block, `vertical-align: top`, its padding cancelled by equal negative margins (layout unmoved, one ring), shifted toward the larger gap; a short phrase's 44 px box overruns the next line and its ring boxes unlinked words (sprint 50, `.crew/sprint/50/link.md`).
