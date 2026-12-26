import { readdirSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
const files = readdirSync('tests')
  .filter((f) => f.endsWith('.mjs') && f !== 'balance-lab.mjs')
  .sort();
const failed = [];
for (const file of files) {
  const r = spawnSync(process.execPath, ['tests/' + file], { encoding: 'utf8', maxBuffer: 16 * 1024 * 1024 });
  if (r.status !== 0) {
    failed.push(file);
    console.error(r.error || r.stderr || r.stdout);
  }
  console.log(r.status === 0 ? 'PASS' : 'FAIL', file);
}
console.log(files.length - failed.length, '/', files.length, failed);
if (failed.length) process.exitCode = 1;
