/**
 * 전체 노션 DB 일괄 변환 + 이미지 다운로드
 * 카테고리별로 변환 직후 바로 이미지를 다운받아 URL 만료 방지
 *
 * node scripts/notion-migrate-all.mjs
 */

import { execSync } from "child_process";

const CATEGORIES = [
  { db: "10372580-8c26-80b9-ac43-d663024769ae", out: "src/content/posts/webPub/html/notion", name: "HTML" },
  { db: "c11b217f-b575-440f-ae40-4b518b7a9bd0", out: "src/content/posts/webPub/css/notion", name: "CSS" },
  { db: "1ec72580-8c26-8026-bb52-ef486d17c913", out: "src/content/posts/webPub/ui/notion", name: "UXUI" },
  { db: "564d76fe-0ed5-41b2-a8a8-766cbf7c29a1", out: "src/content/posts/js/js/notion", name: "Javascript" },
  { db: "10572580-8c26-80a3-9824-f80d18606679", out: "src/content/posts/js/typescript/notion", name: "Typescript" },
  { db: "f6d25d35-f1dc-419b-9515-3c8d63b2c432", out: "src/content/posts/js/react/notion", name: "React" },
  { db: "17d72580-8c26-80e4-8743-d9a688fc0564", out: "src/content/posts/js/supabase-next/notion", name: "supabase+next" },
  { db: "04d2a906-1e27-415f-a6f6-1c21d8119310", out: "src/content/posts/ai/notion", name: "AI" },
  { db: "10772580-8c26-8058-aa5b-e3d492d2c12c", out: "src/content/posts/backend/nodejs/notion", name: "NodeJS" },
  { db: "848d2099-6b6a-47fe-9d1e-c3226f2ebdb5", out: "src/content/posts/etc/git/notion", name: "Git" },
  { db: "d9c5da66-c264-42de-a318-3c7dcb650476", out: "src/content/posts/etc/flutter/notion", name: "Flutter" },
  { db: "18c72580-8c26-80ef-b41d-f9679bba7056", out: "src/content/posts/etc/misc/notion", name: "기타자료" },
  { db: "1ce72580-8c26-8057-b24c-d1673103ca22", out: "src/content/posts/etc/video-edit/notion", name: "영상편집" },
];

let totalMdx = 0;
let totalImg = 0;

for (const cat of CATEGORIES) {
  console.log(`\n${"=".repeat(50)}`);
  console.log(`📂 ${cat.name}`);
  console.log(`${"=".repeat(50)}`);

  try {
    // 1) MDX 변환
    const mdxOut = execSync(
      `node scripts/notion-to-mdx.mjs --db ${cat.db} --out ${cat.out}`,
      { timeout: 600000, maxBuffer: 10 * 1024 * 1024 }
    ).toString();
    const mdxMatch = mdxOut.match(/성공 (\d+)/);
    const mdxCount = mdxMatch ? parseInt(mdxMatch[1]) : 0;
    totalMdx += mdxCount;
    console.log(`  MDX: ${mdxCount}개`);

    // 2) 즉시 이미지 다운로드
    const imgOut = execSync(
      `node scripts/notion-download-images.mjs --dir ${cat.out}`,
      { timeout: 600000, maxBuffer: 10 * 1024 * 1024 }
    ).toString();
    const imgMatch = imgOut.match(/성공 (\d+)/);
    const imgCount = imgMatch ? parseInt(imgMatch[1]) : 0;
    totalImg += imgCount;
    console.log(`  이미지: ${imgCount}개`);

  } catch (err) {
    console.error(`  ❌ 실패: ${err.message.split('\n')[0]}`);
  }
}

console.log(`\n${"=".repeat(50)}`);
console.log(`🎉 전체 완료: MDX ${totalMdx}개 / 이미지 ${totalImg}개`);
console.log(`${"=".repeat(50)}`);
