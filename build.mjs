import { cpSync, mkdirSync, rmSync } from 'node:fs';
import { join } from 'node:path';

const output = 'dist';
rmSync(output, { recursive: true, force: true });
mkdirSync(output);
for (const file of ['index.html', 'style.css', 'app.js', 'sculpture.js', 'assets']) {
  cpSync(file, join(output, file), { recursive: true });
}
