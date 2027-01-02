import { copyFileSync, mkdirSync, mkdtempSync, renameSync, rmSync, existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const root = dirname(fileURLToPath(import.meta.url));
const output = join(root, 'dist');
const stage = mkdtempSync(join(root, '.preview-'));
const files = ['index.html', '404.html', 'css/custom.css', 'images/garden.svg', 'images/logo.webp', 'images/projects/lawn-1.jpg', 'images/projects/lawn-2.jpg', 'images/projects/landscape-1.jpg', 'images/projects/landscape-2.jpg', 'images/projects/hardscape-1.jpg', 'images/projects/hardscape-2.jpg', 'js/utils.js'];

for (const file of files) {
  const target = join(stage, file);
  mkdirSync(dirname(target), { recursive: true });
  copyFileSync(join(root, file), target);
}
const html = readFileSync(join(stage, 'index.html'), 'utf8');
for (const [, ref] of html.matchAll(/(?:href|src)="([^"]+)"/g)) {
  if (ref.startsWith('#')) {
    if (!html.includes('id="' + ref.slice(1) + '"')) throw Error('Missing section ' + ref);
  } else if (!ref.includes(':') && !files.includes(ref.replace(/^\.\//, ''))) {
    throw Error('Missing preview asset ' + ref);
  }
}
if (existsSync(output)) rmSync(output, {recursive:true});
renameSync(stage, output);
console.log('Preview built in dist/');
