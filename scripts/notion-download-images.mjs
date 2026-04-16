/**
 * 노션 S3 임시 이미지 URL → 로컬 다운로드 + MDX 경로 치환
 *
 * 사용법:
 *   node scripts/notion-download-images.mjs --dir <MDX폴더> [--img <이미지폴더>] [--dry-run]
 *
 * 예시:
 *   node scripts/notion-download-images.mjs --dir src/content/posts/js/react/notion
 */

import fs from "fs";
import path from "path";
import { execSync } from "child_process";
import crypto from "crypto";

const args = process.argv.slice(2);
const flag = (n) => { const i = args.indexOf(n); return i !== -1 ? args[i + 1] : undefined; };
const DRY = args.includes("--dry-run");

const MDX_DIR = flag("--dir");
const IMG_BASE = flag("--img") || "public/images/notion";

if (!MDX_DIR) {
  console.error("❌ --dir <MDX폴더경로> 필수");
  process.exit(1);
}

// S3 URL 패턴 (notion 이미지)
const S3_RE = /https:\/\/prod-files-secure\.s3\.us-west-2\.amazonaws\.com\/[^\s)]+/g;

function hash(url) {
  // URL에서 파일 경로 부분만 추출하여 해시 (쿼리 파라미터 제외)
  const base = url.split("?")[0];
  return crypto.createHash("md5").update(base).digest("hex").slice(0, 10);
}

function extFromUrl(url) {
  const base = url.split("?")[0];
  const ext = path.extname(base).toLowerCase();
  return [".png", ".jpg", ".jpeg", ".gif", ".svg", ".webp"].includes(ext) ? ext : ".png";
}

function download(url, dest) {
  try {
    // URL을 파일에 쓰고 curl -K로 읽어서 특수문자 이스케이프 문제 방지
    const tmpUrl = dest + ".url";
    fs.writeFileSync(tmpUrl, `url = "${url}"\noutput = "${dest}"\n`);
    execSync(`curl -sL -K "${tmpUrl}"`, { timeout: 30000 });
    fs.unlinkSync(tmpUrl);
    const stat = fs.statSync(dest);
    if (stat.size < 100) {
      fs.unlinkSync(dest);
      return false;
    }
    return true;
  } catch {
    return false;
  }
}

/* ── 메인 ── */
const files = fs.readdirSync(MDX_DIR).filter((f) => f.endsWith(".mdx"));
console.log(`📂 대상 폴더: ${MDX_DIR} (${files.length}개 파일)\n`);

// MDX 파일별 폴더명 추출 (예: 09_props → notion/09_props/)
let totalFound = 0;
let totalOk = 0;
let totalFail = 0;

for (const file of files) {
  const filePath = path.join(MDX_DIR, file);
  let content = fs.readFileSync(filePath, "utf-8");
  const matches = content.match(S3_RE);
  if (!matches) continue;

  // 중복 제거
  const unique = [...new Set(matches)];
  const slug = file.replace(/\.mdx$/, "");
  const imgDir = path.join(IMG_BASE, slug);

  console.log(`📄 ${file} — ${unique.length}개 이미지`);
  totalFound += unique.length;

  if (!DRY) fs.mkdirSync(imgDir, { recursive: true });

  let idx = 0;
  for (const url of unique) {
    idx++;
    const ext = extFromUrl(url);
    const name = `${String(idx).padStart(2, "0")}${ext}`;
    const dest = path.join(imgDir, name);
    const webPath = `/${imgDir}/${name}`.replace(/^\/public/, "");

    if (DRY) {
      console.log(`  ${idx}. ${name} ← ${url.slice(0, 80)}...`);
    } else {
      const ok = download(url, dest);
      if (ok) {
        // MDX 내 URL을 로컬 경로로 치환
        content = content.split(url).join(webPath);
        console.log(`  ✅ ${name}`);
        totalOk++;
      } else {
        console.log(`  ❌ ${name} (다운로드 실패 — URL 만료 가능)`);
        totalFail++;
      }
    }
  }

  if (!DRY) {
    fs.writeFileSync(filePath, content, "utf-8");
  }
}

console.log(`\n완료: 발견 ${totalFound} / 성공 ${totalOk} / 실패 ${totalFail}`);
if (!DRY) {
  console.log(`📂 이미지 저장: ${IMG_BASE}/`);
  if (totalFail > 0) {
    console.log(`\n⚠️  실패한 이미지는 노션 S3 URL이 만료된 것입니다.`);
    console.log(`   notion-to-mdx.mjs를 다시 실행하면 새 URL이 발급되므로,`);
    console.log(`   다시 실행 후 이 스크립트를 재실행하세요.`);
  }
}
