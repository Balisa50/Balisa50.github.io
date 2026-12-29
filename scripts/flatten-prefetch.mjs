// On Windows, next build writes its link-prefetch files into folders
// (__next.a/b/__PAGE__.txt) while the browser asks for dotted names
// (__next.a.b.__PAGE__.txt). This copies each one to the name that is asked for.
// GitHub builds on Linux, where the names are already right, so it finds nothing.
import { copyFileSync, readdirSync } from "node:fs";
import { join, relative, sep } from "node:path";

let made = 0;
const files = (dir) => readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? files(join(dir, e.name)) : [join(dir, e.name)]));
const walk = (dir) => {
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    if (!e.isDirectory() || e.name === "_next") continue;
    const at = join(dir, e.name);
    if (!e.name.startsWith("__next.")) {
      walk(at);
      continue;
    }
    for (const f of files(at)) {
      copyFileSync(f, join(dir, relative(dir, f).split(sep).join(".")));
      made++;
    }
  }
};
walk("out");
console.log(`prefetch files renamed: ${made}`);
