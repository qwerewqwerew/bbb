/**
 * Notion Database → Astro MDX 마이그레이션 스크립트
 *
 * 사용법:
 *   node scripts/notion-to-mdx.mjs --db <DB_ID> [--out 경로] [--dry-run]
 */

import "dotenv/config";
import fs from "fs";
import path from "path";
import { execSync } from "child_process";

const TOKEN = process.env.NOTION_TOKEN;
if (!TOKEN) { console.error("❌ .env 에 NOTION_TOKEN 설정 필요"); process.exit(1); }

const args = process.argv.slice(2);
const flag = (n) => { const i = args.indexOf(n); return i !== -1 ? args[i + 1] : undefined; };
const DRY = args.includes("--dry-run");
const DB_ID = flag("--db");
const OUT_DIR = flag("--out") || "src/content/posts/notion";

if (!DB_ID) { console.error("❌ --db <ID> 필수"); process.exit(1); }

/* ── curl 기반 API ── */
function api(endpoint, method = "GET", body = null) {
  const cmd = [
    "curl", "-s", "-X", method,
    `"https://api.notion.com/v1${endpoint}"`,
    `-H "Authorization: Bearer ${TOKEN}"`,
    `-H "Notion-Version: 2022-06-28"`,
    `-H "Content-Type: application/json"`,
  ];
  if (body) cmd.push(`-d '${JSON.stringify(body)}'`);
  const out = execSync(cmd.join(" "), { maxBuffer: 10 * 1024 * 1024, timeout: 30000 }).toString();
  return JSON.parse(out);
}

/* ── DB 쿼리 ── */
function queryDB(dbId) {
  const pages = [];
  let cursor;
  do {
    const body = { page_size: 100 };
    if (cursor) body.start_cursor = cursor;
    const res = api(`/databases/${dbId}/query`, "POST", body);
    pages.push(...res.results);
    cursor = res.has_more ? res.next_cursor : undefined;
  } while (cursor);
  return pages;
}

/* ── 블록 재귀 조회 ── */
function getBlocks(blockId) {
  const blocks = [];
  let cursor;
  do {
    const q = cursor ? `?start_cursor=${cursor}&page_size=100` : "?page_size=100";
    const res = api(`/blocks/${blockId}/children${q}`);
    blocks.push(...res.results);
    cursor = res.has_more ? res.next_cursor : undefined;
  } while (cursor);

  for (const block of blocks) {
    if (block.has_children && block.type !== "child_database" && block.type !== "child_page") {
      block.children = getBlocks(block.id);
    }
  }
  return blocks;
}

/* ── 리치텍스트 → 마크다운 ── */
function richToMd(richTexts) {
  if (!richTexts?.length) return "";
  return richTexts
    .map((t) => {
      let s = t.plain_text;
      if (t.annotations.code) s = `\`${s}\``;
      if (t.annotations.bold) s = `**${s}**`;
      if (t.annotations.italic) s = `*${s}*`;
      if (t.annotations.strikethrough) s = `~~${s}~~`;
      if (t.href) s = `[${s}](${t.href})`;
      return s;
    })
    .join("");
}

/* ── 블록 → 마크다운 ── */
function blocksToMd(blocks, depth = 0) {
  const lines = [];
  const pad = "  ".repeat(depth);

  for (const b of blocks) {
    const t = b.type;
    const d = b[t];
    if (!d) continue;

    switch (t) {
      case "paragraph":
        lines.push(`${pad}${richToMd(d.rich_text)}`);
        break;
      case "heading_1":
        lines.push(`\n## ${richToMd(d.rich_text)}`);
        break;
      case "heading_2":
        lines.push(`\n### ${richToMd(d.rich_text)}`);
        break;
      case "heading_3":
        lines.push(`\n#### ${richToMd(d.rich_text)}`);
        break;
      case "bulleted_list_item":
        lines.push(`${pad}- ${richToMd(d.rich_text)}`);
        break;
      case "numbered_list_item":
        lines.push(`${pad}1. ${richToMd(d.rich_text)}`);
        break;
      case "to_do":
        lines.push(`${pad}- [${d.checked ? "x" : " "}] ${richToMd(d.rich_text)}`);
        break;
      case "toggle":
        lines.push(`\n<Accordion client:load title="${richToMd(d.rich_text).replace(/"/g, "&quot;")}">\n`);
        if (b.children) lines.push(blocksToMd(b.children, 0));
        lines.push(`\n</Accordion>\n`);
        break;
      case "code": {
        const lang = d.language === "plain text" ? "text" : (d.language || "");
        const code = richToMd(d.rich_text);
        const cap = d.caption?.length ? richToMd(d.caption) : "";
        const attr = cap ? ` title="${cap}"` : "";
        lines.push(`\n\`\`\`${lang}${attr}\n${code}\n\`\`\`\n`);
        break;
      }
      case "quote":
        lines.push(`\n> ${richToMd(d.rich_text)}\n`);
        break;
      case "callout": {
        const icon = d.icon?.emoji || "";
        lines.push(`\n<Notice type="info">${icon} ${richToMd(d.rich_text)}</Notice>\n`);
        break;
      }
      case "divider":
        lines.push("\n---\n");
        break;
      case "image": {
        const url = d.type === "external" ? d.external.url : d.file?.url || "";
        const cap = d.caption?.length ? richToMd(d.caption) : "";
        lines.push(`\n![${cap}](${url})\n`);
        break;
      }
      case "video": {
        const url = d.type === "external" ? d.external.url : d.file?.url || "";
        lines.push(`\n<Video width="100%" src="${url}" />\n`);
        break;
      }
      case "embed":
      case "bookmark":
        lines.push(`\n<Link href="${d.url || ""}">${d.url || ""}</Link>\n`);
        break;
      case "table": {
        if (b.children) {
          const rows = b.children.map((r) =>
            r.table_row.cells.map((c) => richToMd(c))
          );
          if (rows.length) {
            lines.push("");
            lines.push("| " + rows[0].join(" | ") + " |");
            lines.push("| " + rows[0].map(() => "---").join(" | ") + " |");
            for (let r = 1; r < rows.length; r++) {
              lines.push("| " + rows[r].join(" | ") + " |");
            }
            lines.push("");
          }
        }
        break;
      }
      case "column_list":
        if (b.children) {
          lines.push(`\n<Grid cols=\\{${b.children.length}\\}>`);
          for (const col of b.children) {
            lines.push(`<div>\n`);
            if (col.children) lines.push(blocksToMd(col.children, 0));
            lines.push(`\n</div>`);
          }
          lines.push(`</Grid>\n`);
        }
        break;
      case "child_page":
      case "child_database":
        break;
      default:
        lines.push(`<!-- unsupported: ${t} -->`);
    }

    if (b.children && t !== "toggle" && t !== "table" && t !== "column_list") {
      lines.push(blocksToMd(b.children, depth + 1));
    }
  }
  return lines.join("\n");
}

/* ── MDX 이스케이프 ── */
function escapeMdx(md) {
  const parts = md.split(/(```[\s\S]*?```)/g);
  return parts.map((p, i) => {
    if (i % 2 === 1) return p;
    return p.replace(/(?<!\\)\{/g, "\\{").replace(/(?<!\\)\}/g, "\\}");
  }).join("");
}

/* ── 속성 추출 ── */
function getProp(page, name) {
  const p = page.properties[name];
  if (!p) return undefined;
  switch (p.type) {
    case "title": return p.title.map((t) => t.plain_text).join("") || undefined;
    case "rich_text": return p.rich_text.map((t) => t.plain_text).join("") || undefined;
    case "number": return p.number;
    case "select": return p.select?.name;
    case "multi_select": return p.multi_select.map((s) => s.name);
    default: return undefined;
  }
}

/* ── frontmatter ── */
function buildFm(page, seq) {
  const raw = getProp(page, "이름") || getProp(page, "Name") || "Untitled";
  const title = `${seq}. ${raw}`;
  const desc = getProp(page, "설명") || getProp(page, "description") || "";
  const tags = getProp(page, "태그") || getProp(page, "tags") || [];

  const l = ["---"];
  l.push(`title: "${title.replace(/"/g, '\\"')}"`);
  if (desc) l.push(`description: "${desc.replace(/"/g, '\\"')}"`);
  l.push("draft: false");
  if (tags.length) { l.push("tags:"); tags.forEach((t) => l.push(`  - ${t}`)); }
  l.push("---");
  return { raw, fm: l.join("\n") };
}

function toSlug(s) {
  return s.trim().toLowerCase().replace(/\s+/g, "-").replace(/[^a-z0-9가-힣-]/g, "").slice(0, 60) || "untitled";
}

/* ── 메인 ── */
console.log("📡 노션 DB 조회 중...\n");
const pages = queryDB(DB_ID);

pages.sort((a, b) => {
  const na = getProp(a, "순번") ?? 999;
  const nb = getProp(b, "순번") ?? 999;
  return na - nb;
});

console.log(`📄 총 ${pages.length}개 페이지\n`);
if (!DRY) fs.mkdirSync(OUT_DIR, { recursive: true });

let ok = 0, fail = 0;

for (let i = 0; i < pages.length; i++) {
  const page = pages[i];
  const seq = String(i + 1).padStart(2, "0");
  try {
    const { raw, fm } = buildFm(page, seq);
    const filename = `${seq}_${toSlug(raw)}.mdx`;
    console.log(`  변환: ${raw}...`);

    const blocks = getBlocks(page.id);
    const body = escapeMdx(blocksToMd(blocks));
    const content = `${fm}\n\n${body}\n`;

    if (DRY) {
      console.log(`── ${filename} ──`);
      console.log(content.slice(0, 500) + (content.length > 500 ? "\n..." : ""));
    } else {
      fs.writeFileSync(path.join(OUT_DIR, filename), content, "utf-8");
      console.log(`  ✅ ${filename}`);
    }
    ok++;
  } catch (err) {
    fail++;
    console.error(`  ❌ 실패 (${page.id}): ${err.message}`);
  }
}

console.log(`\n완료: 성공 ${ok} / 실패 ${fail}`);
if (!DRY) console.log(`📂 출력: ${OUT_DIR}`);
