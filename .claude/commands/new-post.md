# 새 글 생성

`scripts/new-post.mjs`를 실행해서 새 MDX 파일을 생성한다.

```bash
node scripts/new-post.mjs
```

스크립트가 없으면 아래 순서로 생성한다.

1. `scripts/` 폴더가 없으면 만든다.
2. 아래 코드를 `scripts/new-post.mjs`로 저장한다.

```js
import fs from 'fs';
import path from 'path';
import readline from 'readline';

const BASE = 'src/content/posts';
const CATS = {
  '1':  'ai',
  '2':  'webpub/html',
  '3':  'webpub/css',
  '4':  'webpub/ui',
  '5':  'js/js',
  '6':  'js/react/basics',
  '7':  'js/react/project-영화앱',
  '8':  'js/react/project-이력서',
  '9':  'backend/python',
  '10': 'backend/database',
  '11': 'design',
  '12': 'etc',
};

const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
const q  = (msg) => new Promise(res => rl.question(msg, res));

const nextNum = (dir) => {
  if (!fs.existsSync(dir)) return '01';
  const nums = fs.readdirSync(dir)
    .filter(f => f.endsWith('.mdx'))
    .map(f => parseInt(f))
    .filter(n => !isNaN(n));
  if (!nums.length) return '01';
  return String(Math.max(...nums) + 1).padStart(2, '0');
};

console.log('\n📁 카테고리 선택:');
Object.entries(CATS).forEach(([k, v]) => console.log(`  ${k.padStart(2)}. ${v}`));

const num   = await q('\n번호: ');
const title = await q('제목: ');
const desc  = await q('설명: ');
rl.close();

if (!CATS[num]) { console.error('❌ 잘못된 번호'); process.exit(1); }

const dir  = path.join(BASE, CATS[num]);
const slug = title.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9가-힣-]/g, '') || 'untitled';
const seq  = nextNum(dir);
const file = path.join(dir, `${seq}_${slug}.mdx`);
const date = new Date().toISOString().split('T')[0];

const content = `---
title: "${title}"
description: "${desc}"
date: ${date}
---

## ${title}

여기에 내용을 작성하세요.
`;

fs.mkdirSync(dir, { recursive: true });
fs.writeFileSync(file, content, 'utf-8');
console.log(`\n✅ 생성 완료: ${file}`);
```

3. 실행한다.
