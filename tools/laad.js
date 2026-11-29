// Laadt de data in node, voor de tools.
import fs from "fs";
import path from "path";
import { zetData, BESTANDEN } from "../app/motor/bibliotheek.js";
export const root = path.join(path.dirname(new URL(import.meta.url).pathname), "..");
export function laad() {
  const d = {};
  for (const n of BESTANDEN) d[n] = JSON.parse(fs.readFileSync(path.join(root, "data", n + ".json"), "utf8"));
  zetData(d);
  return d;
}
