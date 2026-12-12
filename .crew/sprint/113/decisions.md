# Sprint 113: decisions

1. **Gc is next (Atlas).** Fe's baseline is due on or after 13 Dec 20:58 UTC, and this run fired
   at 12 Dec 23:31, so the milestone's next sprint is Gc.
2. **The first step's read sets the rule (Atlas).** Production's `/api/crew` after #194 carried 10
   moments (the site's `MAX_MOMENTS`) and a 60-moment replay; sprint 112 reached 5 moments 2.3
   minutes after kickoff. So `/` takes `/crew`'s tally as it is (`MARKS.max` 10), live and open,
   from 1024, with no new mark rule (`contract.md`, "The first step").
3. **Gc's share of the chunk is 500 B (Atlas).** The milestone has 837 B left of its 4,096, and Gd
   needs the rest for its inking and count.
