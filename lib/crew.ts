import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

// The crew's record, read from its own sprint notes when the site builds.

type Retro = { outcome?: string; lens?: { important?: number } };

const SPRINTS = join(process.cwd(), ".crew/sprint");

function retros(): Retro[] {
  return readdirSync(SPRINTS, { recursive: true, encoding: "utf8" })
    .filter((path) => path.endsWith("retro.json"))
    .map((path) => JSON.parse(readFileSync(join(SPRINTS, path), "utf8")));
}

export function crewRecord() {
  const all = retros();
  return {
    shipped: all.filter(({ outcome }) => outcome?.startsWith("merged")).length,
    caught: all.reduce((sum, { lens }) => sum + (lens?.important ?? 0), 0),
  };
}
