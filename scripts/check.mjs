import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync } from 'node:fs';
import { extname, resolve } from 'node:path';

for (const directory of ['public', 'scripts']) {
  for (const file of readdirSync(directory, { recursive: true, withFileTypes: true })) {
    if (file.isFile() && ['.js', '.mjs'].includes(extname(file.name))) {
      execFileSync(process.execPath, ['--check', resolve(file.parentPath, file.name)], { stdio: 'inherit' });
    }
  }
}

// Approved Scepter Assets exports. Both use the same hollow torch handle.
for (const [name, expected] of [
  ['scepter-wellness.svg', '0f0d2ea050df8291395c6d1704504770c0d6b1b20ac53e0add7de918da2b8c2d'],
  ['scepter-emblem.svg', '6aaaa242bd84abbe1b985104435788474e590c72d8b4e59c7cd46ee3977de5e9']
]) {
  const actual = createHash('sha256').update(readFileSync('public/assets/' + name)).digest('hex');
  if (actual !== expected) throw new Error(name + ' differs from the approved hollow torch artwork.');
}
const html = readFileSync('public/toolbox.html', 'utf8');
for (const [, path] of html.matchAll(/(?:href|src)="(\.\/[^"]+)"/g)) {
  readFileSync(resolve('public', path));
}
console.log('Scepter UI syntax and toolbox entry assets verified.');
