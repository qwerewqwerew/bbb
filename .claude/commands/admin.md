# 로컬 Admin CMS 서버 실행

`scripts/admin.mjs`를 실행해서 로컬 CMS 서버를 시작한다.

```bash
node scripts/admin.mjs
```

스크립트가 없으면 아래 코드를 `scripts/admin.mjs`로 저장한 뒤 실행한다.

```js
import http from 'http';
import fs   from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const ROOT = path.resolve(fileURLToPath(new URL('.', import.meta.url)), '..');
const BASE = path.join(ROOT, 'src/content/posts');
const PORT = 3333;

const CATS = [
  'ai','webpub/html','webpub/css','webpub/ui',
  'js/js','js/react/basics','js/react/project-영화앱','js/react/project-이력서',
  'backend/python','backend/database','design','etc',
];

const nextNum = (dir) => {
  if (!fs.existsSync(dir)) return '01';
  const nums = fs.readdirSync(dir)
    .filter(f => f.endsWith('.mdx'))
    .map(f => parseInt(f))
    .filter(n => !isNaN(n));
  if (!nums.length) return '01';
  return String(Math.max(...nums) + 1).padStart(2, '0');
};

const getPosts = () => {
  const result = [];
  const walk = (dir, cat) => {
    if (!fs.existsSync(dir)) return;
    fs.readdirSync(dir).forEach(f => {
      const full = path.join(dir, f);
      if (fs.statSync(full).isDirectory()) { walk(full, cat + '/' + f); return; }
      if (!f.endsWith('.mdx')) return;
      result.push({ cat, file: f, path: path.relative(ROOT, full).replace(/\\/g, '/') });
    });
  };
  CATS.forEach(c => walk(path.join(BASE, c), c));
  return result;
};

const parseBody = (req) => new Promise(res => {
  let buf = '';
  req.on('data', c => (buf += c));
  req.on('end', () => { try { res(JSON.parse(buf)); } catch { res({}); } });
});

const HTML = `<!DOCTYPE html>
<html lang="ko">
<head>
<meta charset="UTF-8">
<title>CoalaCoding Admin</title>
<style>
  *{box-sizing:border-box;margin:0;padding:0}
  body{font-family:system-ui,sans-serif;background:#0f172a;color:#e2e8f0;height:100vh;display:flex;flex-direction:column}
  header{padding:12px 20px;background:#1e293b;border-bottom:1px solid #334155;display:flex;align-items:center;gap:12px}
  header h1{font-size:1rem;font-weight:600;color:#38bdf8}
  .wrap{display:flex;flex:1;overflow:hidden}
  aside{width:260px;background:#1e293b;border-right:1px solid #334155;overflow-y:auto;padding:12px}
  aside h2{font-size:.75rem;color:#94a3b8;margin-bottom:8px;text-transform:uppercase;letter-spacing:.05em}
  .post-item{padding:6px 8px;border-radius:4px;cursor:pointer;font-size:.8rem;color:#cbd5e1;margin-bottom:2px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  .post-item:hover{background:#334155}
  main{flex:1;display:flex;flex-direction:column;overflow:hidden}
  .form{padding:12px 16px;background:#1e293b;border-bottom:1px solid #334155;display:flex;gap:8px;flex-wrap:wrap;align-items:center}
  select,input{background:#0f172a;border:1px solid #334155;color:#e2e8f0;padding:6px 10px;border-radius:4px;font-size:.85rem}
  select{width:220px}
  input{flex:1;min-width:160px}
  input.desc{width:100%;flex:none}
  button{padding:6px 16px;border-radius:4px;border:none;cursor:pointer;font-size:.85rem;font-weight:600;background:#38bdf8;color:#0f172a}
  button:hover{background:#7dd3fc}
  #editor{flex:1}
  #msg{padding:8px 16px;font-size:.8rem;color:#4ade80;background:#1e293b;border-top:1px solid #334155;min-height:28px}
</style>
</head>
<body>
<header><h1>🐨 CoalaCoding Admin</h1></header>
<div class="wrap">
  <aside>
    <h2>글 목록</h2>
    <div id="list">로딩 중…</div>
  </aside>
  <main>
    <div class="form">
      <select id="cat">${CATS.map(c => \`<option value="\${c}">\${c}</option>\`).join('')}</select>
      <input id="title" placeholder="제목" />
      <input id="desc" class="desc" placeholder="설명 (description)" />
      <button onclick="save()">저장</button>
    </div>
    <div id="editor"></div>
    <div id="msg"></div>
  </main>
</div>
<script src="https://cdnjs.cloudflare.com/ajax/libs/monaco-editor/0.52.0/min/vs/loader.min.js"></script>
<script>
require.config({ paths: { vs: 'https://cdnjs.cloudflare.com/ajax/libs/monaco-editor/0.52.0/min/vs' } });
let editor;
require(['vs/editor/editor.main'], () => {
  editor = monaco.editor.create(document.getElementById('editor'), {
    value: '## 제목\\n\\n여기에 내용을 작성하세요.',
    language: 'markdown',
    theme: 'vs-dark',
    fontSize: 14,
    wordWrap: 'on',
    minimap: { enabled: false },
    scrollBeyondLastLine: false,
  });
});

async function save() {
  const cat   = document.getElementById('cat').value;
  const title = document.getElementById('title').value.trim();
  const desc  = document.getElementById('desc').value.trim();
  const body  = editor.getValue();
  if (!title) { alert('제목을 입력하세요'); return; }
  const res  = await fetch('/api/save', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ cat, title, desc, body }),
  });
  const data = await res.json();
  document.getElementById('msg').textContent = data.ok ? '✅ ' + data.file : '❌ ' + data.error;
  if (data.ok) loadList();
}

async function loadList() {
  const res  = await fetch('/api/posts');
  const list = await res.json();
  document.getElementById('list').innerHTML = list
    .map(p => \`<div class="post-item" title="\${p.path}">\${p.cat}/<b>\${p.file}</b></div>\`)
    .join('');
}
loadList();
</script>
</body>
</html>`;

const srv = http.createServer(async (req, res) => {
  const json = (d, s=200) => {
    res.writeHead(s, {'Content-Type':'application/json;charset=utf-8'});
    res.end(JSON.stringify(d));
  };

  if (req.url === '/' || req.url === '/admin') {
    res.writeHead(200, {'Content-Type':'text/html;charset=utf-8'});
    return res.end(HTML);
  }
  if (req.url === '/api/posts' && req.method === 'GET') return json(getPosts());
  if (req.url === '/api/save'  && req.method === 'POST') {
    try {
      const { cat, title, desc, body } = await parseBody(req);
      if (!cat || !title) return json({ ok:false, error:'필수값 누락' }, 400);
      const dir  = path.join(BASE, cat);
      const slug = title.toLowerCase().replace(/\s+/g,'-').replace(/[^a-z0-9가-힣-]/g,'') || 'untitled';
      const seq  = nextNum(dir);
      const file = `${seq}_${slug}.mdx`;
      const mdx  = `---\ntitle: "${title}"\ndescription: "${desc||''}"\ndate: ${new Date().toISOString().split('T')[0]}\n---\n\n${body}`;
      fs.mkdirSync(dir, { recursive:true });
      fs.writeFileSync(path.join(dir, file), mdx, 'utf-8');
      return json({ ok:true, file: path.relative(ROOT, path.join(dir,file)).replace(/\\/g,'/') });
    } catch(e) { return json({ ok:false, error:e.message }, 500); }
  }
  res.writeHead(404); res.end('Not found');
});

srv.listen(PORT, () => console.log(`\n🐨 CoalaCoding Admin → http://localhost:${PORT}\n`));
```

실행 후 브라우저에서 `http://localhost:3333` 을 연다.
