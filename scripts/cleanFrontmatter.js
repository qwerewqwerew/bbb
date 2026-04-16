import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const postsDir = path.join(__dirname, "../src/content/posts");

function extractAndCleanFrontmatter(content) {
  // 프론트메타 영역 추출 (---)
  const frontmatterRegex = /^---\n([\s\S]*?)\n---\n/;
  const match = content.match(frontmatterRegex);

  if (!match) {
    return content; // 프론트메타가 없으면 그대로 반환
  }

  const frontmatterStr = match[1];
  const bodyContent = content.slice(match[0].length);

  // YAML 파싱 (간단한 방식)
  const lines = frontmatterStr.split("\n");
  let title = "";

  for (const line of lines) {
    if (line.startsWith("title:")) {
      title = line.substring(6).trim();
      // 따옴표 제거
      if (
        (title.startsWith('"') && title.endsWith('"')) ||
        (title.startsWith("'") && title.endsWith("'"))
      ) {
        title = title.slice(1, -1);
      }
      break;
    }
  }

  if (!title) {
    console.warn(`Warning: No title found in ${match[0]}`);
    return content; // title이 없으면 원본 반환
  }

  // 새로운 프론트메타 생성
  const newFrontmatter = `---\ntitle: ${title}\n---\n`;

  return newFrontmatter + bodyContent;
}

function processDirectory(dir) {
  const files = fs.readdirSync(dir);

  for (const file of files) {
    const fullPath = path.join(dir, file);
    const stat = fs.statSync(fullPath);

    if (stat.isDirectory()) {
      processDirectory(fullPath);
    } else if (file.endsWith(".mdx") || file.endsWith(".md")) {
      try {
        const content = fs.readFileSync(fullPath, "utf-8");
        const cleanedContent = extractAndCleanFrontmatter(content);

        if (content !== cleanedContent) {
          fs.writeFileSync(fullPath, cleanedContent, "utf-8");
          console.log(`✓ Cleaned: ${fullPath}`);
        } else {
          console.log(`- Skipped (no changes): ${fullPath}`);
        }
      } catch (error) {
        console.error(`✗ Error processing ${fullPath}:`, error.message);
      }
    }
  }
}

console.log("Starting frontmatter cleanup...");
console.log(`Processing directory: ${postsDir}\n`);

processDirectory(postsDir);

console.log("\n✓ Cleanup complete!");
