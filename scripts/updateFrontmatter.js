import fs from "fs";
import path from "path";
import matter from "gray-matter";

const postsDir = "src/content/posts";

function updateFiles(dirPath) {
  const entries = fs.readdirSync(dirPath, { withFileTypes: true });

  entries.forEach((entry) => {
    const fullPath = path.join(dirPath, entry.name);

    if (entry.isDirectory()) {
      updateFiles(fullPath);
    } else if (entry.name.endsWith(".mdx") || entry.name.endsWith(".md")) {
      const content = fs.readFileSync(fullPath, "utf-8");
      const { data, content: body } = matter(content);

      // 카테고리 자동 감지
      // fullPath에서 src/content/posts/ 이후의 경로만 추출
      const startIndex = fullPath.indexOf("posts" + path.sep);
      const relativePath = startIndex !== -1
        ? fullPath.substring(startIndex + 6) // "posts".length + 1
        : fullPath.replace(postsDir + path.sep, "");

      const parts = relativePath.split(path.sep);
      const category = parts[0];
      const subcategory = parts.length > 2 ? parts[1] : null;

      // frontmatter 업데이트
      // category가 없거나 "src"인 경우 올바른 category로 업데이트
      if (!data.category || data.category === "src") {
        data.category = category;
      }
      // subcategory가 없거나 "content"인 경우 올바른 subcategory로 업데이트 (또는 제거)
      if (subcategory && (!data.subcategory || data.subcategory === "content")) {
        data.subcategory = subcategory;
      }
      if (!data.order && !data.date) {
        data.order = 999;
      }

      // 파일 다시 쓰기
      const updatedContent = matter.stringify(body, data);
      fs.writeFileSync(fullPath, updatedContent, "utf-8");
      console.log(`✅ ${relativePath}`);
    }
  });
}

try {
  updateFiles(postsDir);
  console.log("\n✅ Frontmatter 업데이트 완료");
} catch (err) {
  console.error("❌ 에러:", err.message);
}
