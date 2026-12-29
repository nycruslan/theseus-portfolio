import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

// The crew's record, read from its own sprint notes when the site builds.

type Retro = { lens?: { important?: number } };

const SPRINTS = join(process.cwd(), ".crew/sprint");

export function crewRecord() {
  const files = readdirSync(SPRINTS, { recursive: true, encoding: "utf8" });
  const retros = files
    .filter((path) => path.endsWith("retro.json"))
    .map(
      (path): Retro => JSON.parse(readFileSync(join(SPRINTS, path), "utf8")),
    );
  return {
    // Written once a sprint has merged; a retro is written before.
    shipped: files.filter((path) => path.endsWith("merge.json")).length,
    caught: retros.reduce((sum, { lens }) => sum + (lens?.important ?? 0), 0),
  };
}
