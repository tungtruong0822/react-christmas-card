// The bundler ships styles as dist/index.css; the .d.ts files must not keep `import './x.scss'`
// lines, or TypeScript in apps that install the package may fail to resolve them.
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const dir = fileURLToPath(new URL('../dist', import.meta.url));
for (const file of readdirSync(dir)) {
  if (!file.endsWith('.d.ts')) continue;
  const path = join(dir, file);
  const text = readFileSync(path, 'utf8');
  const next = text.replace(/^import ['"][^'"]+\.s?css['"];\r?\n/gm, '');
  if (next !== text) writeFileSync(path, next);
}
