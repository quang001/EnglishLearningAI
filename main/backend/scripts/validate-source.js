import { execFileSync } from 'node:child_process';
import { readdirSync, statSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const rootDir = join(dirname(fileURLToPath(import.meta.url)), '..');
const srcDir = join(rootDir, 'src');

function listJavaScriptFiles(dir) {
  return readdirSync(dir).flatMap((name) => {
    const fullPath = join(dir, name);
    const stat = statSync(fullPath);
    if (stat.isDirectory()) return listJavaScriptFiles(fullPath);
    return name.endsWith('.js') ? [fullPath] : [];
  });
}

for (const file of listJavaScriptFiles(srcDir)) {
  execFileSync(process.execPath, ['--check', file], { stdio: 'inherit' });
}

await import(pathToFileURL(join(srcDir, 'app.js')).href);

console.log('Backend source validation passed');
