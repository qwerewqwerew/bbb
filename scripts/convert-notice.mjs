import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const contentDir = path.join(__dirname, '../src/content');

// 재귀적으로 모든 MDX 파일 찾기
function findMdxFiles(dir) {
  let files = [];
  const items = fs.readdirSync(dir);

  for (const item of items) {
    const fullPath = path.join(dir, item);
    const stat = fs.statSync(fullPath);

    if (stat.isDirectory()) {
      files = files.concat(findMdxFiles(fullPath));
    } else if (item.endsWith('.mdx')) {
      files.push(fullPath);
    }
  }

  return files;
}

// ::: 문법을 <Notice> 태그로 변환 (정규식 기반, 모든 경우 처리)
function convertNoticeBlocks(content) {
  // 패턴: 들여쓰기(선택) + :::type + 내용(여러 줄, non-greedy) + 들여쓰기와 일치하는 :::
  return content.replace(
    /^([ \t]*):::(note|info|warning|tip|danger)\s*\n([\s\S]*?)\n\1:::\s*$/gm,
    (match, indent, type, blockContent) => {
      const noticeType = type === 'danger' ? 'warning' : type;
      return `${indent}<Notice type="${noticeType}">\n${blockContent}\n${indent}</Notice>`;
    }
  );
}

// 모든 MDX 파일 처리
function processAllFiles() {
  const files = findMdxFiles(contentDir);
  let processedCount = 0;
  let changedCount = 0;

  for (const file of files) {
    processedCount++;
    const content = fs.readFileSync(file, 'utf-8');
    const updated = convertNoticeBlocks(content);

    if (content !== updated) {
      fs.writeFileSync(file, updated, 'utf-8');
      changedCount++;
      // console.log(`✓ 변환됨: ${path.relative(contentDir, file)}`);
    }
  }

  // console.log(`\n총 ${processedCount}개 파일 검사, ${changedCount}개 파일 수정됨`);
}

processAllFiles();
