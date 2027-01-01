import { execFileSync } from 'node:child_process';
import { readdirSync, readFileSync } from 'node:fs';
import { extname, resolve } from 'node:path';

for (const directory of ['public', 'scripts']) {
  for (const file of readdirSync(directory, { recursive: true, withFileTypes: true })) {
    if (file.isFile() && ['.js', '.mjs'].includes(extname(file.name))) {
      execFileSync(process.execPath, ['--check', resolve(file.parentPath, file.name)], { stdio: 'inherit' });
    }
  }
}

const html = readFileSync('public/toolbox.html', 'utf8');
for (const [, path] of html.matchAll(/(?:href|src)="(\.\/[^"]+)"/g)) {
  readFileSync(resolve('public', path));
}
console.log('Scepter UI syntax and toolbox entry assets verified.');
