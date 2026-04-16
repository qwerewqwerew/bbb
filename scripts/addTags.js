import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";

const POSTS_FOLDER = "src/content/posts";

// 카테고리별 기본 tags 매핑
const categoryTagsMap = {
  "webpub/css": ["CSS"],
  "webpub/html": ["HTML"],
  "webpub/ui": ["UI/UX", "JavaScript"],
  "js/react": ["React", "JavaScript"],
  "js/js": ["JavaScript"],
  "backend/python": ["Python"],
  "backend/database": ["Database", "SQL"],
  "design/blender": ["Blender", "3D"],
  ai: ["AI", "인공지능"],
  blog: ["블로그"],
  etc: ["기타"],
};

// 파일명에서 추가 tags 추출
const extractTagsFromFilename = (filename) => {
  const name = filename.replace(/\.[^/.]+$/, "").toLowerCase();
  const additionalTags = [];

  // 특정 키워드로 추가 tags 생성
  const keywordMap = {
    animation: "애니메이션",
    transition: "전환",
    transform: "변환",
    hover: "호버",
    effect: "효과",
    responsive: "반응형",
    grid: "그리드",
    flexbox: "플렉스박스",
    form: "폼",
    nav: "네비게이션",
    menu: "메뉴",
    slide: "슬라이드",
    scroll: "스크롤",
    gsap: "GSAP",
    swiper: "Swiper",
    ajax: "AJAX",
    accordion: "아코디언",
    tab: "탭",
    modal: "모달",
    selector: "선택자",
    var: "변수",
    clamp: "클램프",
    calc: "계산",
    mask: "마스크",
    clip: "클립",
    retina: "레티나",
    container: "컨테이너",
    tailwind: "Tailwind",
  };

  Object.entries(keywordMap).forEach(([keyword, tag]) => {
    if (name.includes(keyword)) {
      additionalTags.push(tag);
    }
  });

  return additionalTags;
};

// 파일 처리
const processFiles = (folderPath, baseFolder = folderPath) => {
  const items = fs.readdirSync(folderPath);

  items.forEach((item) => {
    const fullPath = path.join(folderPath, item);
    const stats = fs.statSync(fullPath);

    if (stats.isDirectory()) {
      processFiles(fullPath, baseFolder);
    } else if (item.endsWith(".md") || item.endsWith(".mdx")) {
      const file = fs.readFileSync(fullPath, "utf-8");
      const { data, content } = matter(file);

      // 이미 tags가 있으면 스킵
      if (data.tags && Array.isArray(data.tags) && data.tags.length > 0) {
        console.log(`⏭️  ${item} (이미 tags 있음)`);
        return;
      }

      // 카테고리 결정
      const relativePath = path
        .relative(baseFolder, fullPath)
        .replace(/\\/g, "/")
        .toLowerCase();
      const pathParts = relativePath.split("/");
      let category = pathParts[0];

      // 깊은 폴더 구조에서 두 번째 부분도 포함
      if (pathParts.length > 2) {
        const subCategory = pathParts[1];
        const fullCategory = `${category}/${subCategory}`;
        if (categoryTagsMap[fullCategory]) {
          category = fullCategory;
        }
      }

      // 기본 tags 가져오기
      const baseTags = categoryTagsMap[category] || [category];
      const additionalTags = extractTagsFromFilename(item);
      const allTags = [...baseTags, ...additionalTags];
      const uniqueTags = [...new Set(allTags)]; // 중복 제거

      // 필드 순서: title -> tags (다른 필드는 제거)
      const titleStr = typeof data.title === "string" && /^[a-zA-Z0-9가-힣\s\-_().]*$/.test(data.title)
        ? data.title
        : JSON.stringify(data.title);

      const newFrontmatter = `---\ntitle: ${titleStr}\ntags:\n${uniqueTags.map((tag) => `  - ${tag}`).join("\n")}\n---`;

      const newContent = `${newFrontmatter}\n${content}`;
      fs.writeFileSync(fullPath, newContent);

      console.log(`✅ ${item}`);
      console.log(`   Tags: [${uniqueTags.join(", ")}]`);
    }
  });
};

try {
  console.log("🏷️  프론트메타에 tags 추가 중...\n");
  processFiles(POSTS_FOLDER);

  // blog 폴더도 처리
  const BLOG_FOLDER = "src/content/blog";
  if (fs.existsSync(BLOG_FOLDER)) {
    console.log("\n📝 Blog 폴더 처리 중...\n");
    processFiles(BLOG_FOLDER, BLOG_FOLDER);
  }

  console.log("\n✨ 완료!");
} catch (err) {
  console.error("❌ 오류:", err);
}
