import { rmSync } from 'node:fs';
import { subpaths } from './subpaths.mjs';

for (const dir of ['cjs', 'esm', 'dist', ...subpaths]) {
  rmSync(new URL(`../${dir}`, import.meta.url), {
    recursive: true,
    force: true,
  });
}
