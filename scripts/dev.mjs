/**
 * dev.mjs - cmd.exe 없이 병렬로 개발 서버를 실행하는 스크립트
 * concurrently는 Windows에서 cmd.exe를 필요로 하므로 이 스크립트로 대체
 */
import { spawn } from 'child_process';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';
import { readFileSync } from 'fs';

const __dir = dirname(fileURLToPath(import.meta.url));
const root = resolve(__dir, '..');
const node = process.execPath; // 현재 실행 중인 node 바이너리 경로

const colors = ['\x1b[36m', '\x1b[33m', '\x1b[32m', '\x1b[0m'];
const reset = '\x1b[0m';

function run(label, cmd, args, colorIdx) {
  const color = colors[colorIdx] ?? reset;
  const prefix = `${color}[${label}]${reset} `;

  const p = spawn(cmd, args, {
    stdio: ['ignore', 'pipe', 'pipe'],
    cwd: root,
    shell: false,
  });

  p.stdout?.on('data', d => process.stdout.write(prefix + d));
  p.stderr?.on('data', d => process.stderr.write(prefix + d));
  p.on('error', err => console.error(prefix + 'Error: ' + err.message));
  p.on('exit', code => code && console.log(prefix + `exited with code ${code}`));
  return p;
}

// astro 진입점 확인
const astroPkg = JSON.parse(readFileSync(resolve(root, 'node_modules/astro/package.json'), 'utf-8'));
const astroEntry = resolve(root, 'node_modules/astro', astroPkg.bin.astro);

run('theme', node, [resolve(__dir, 'themeGenerator.js'), '--watch'], 0);
run('json',  node, [resolve(__dir, 'jsonGenerator.js'),  '--watch'], 1);
run('astro', node, [astroEntry, 'dev'], 2);
