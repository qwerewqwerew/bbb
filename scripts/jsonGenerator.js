import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";

const JSON_FOLDER = "./.json";
const POSTS_FOLDER = "src/content/posts";
const BLOG_FOLDER = "src/content/blog";

// get data from markdown files in a folder
const getData = (folder, slugPrefix) => {
  const getPath = fs.readdirSync(folder);
  const removeIndex = getPath.filter((item) => !item.startsWith("-"));

  const getPaths = removeIndex.flatMap((filename) => {
    const filepath = path.join(folder, filename);
    const stats = fs.statSync(filepath);
    const isFolder = stats.isDirectory();

    if (isFolder) {
      return getData(filepath, slugPrefix);
    } else if (filename.endsWith(".md") || filename.endsWith(".mdx")) {
      const file = fs.readFileSync(filepath, "utf-8");
      const { data, content } = matter(file);

      // Create slug from file path structure
      const baseFolder = slugPrefix === "blog" ? BLOG_FOLDER : POSTS_FOLDER;
      const relativePath = path.relative(baseFolder, filepath).replace(/\.[^/.]+$/, "");
      const parts = relativePath.split(path.sep);
      const category = slugPrefix === "blog" ? "blog" : (parts[0] || "uncategorized");

      // Astro normalizes slugs: lowercase + spaces to hyphens
      const normalizedPath = relativePath.replace(/\\/g, "/").toLowerCase().replace(/ /g, "-");
      const slug = slugPrefix === "blog"
        ? `blog/${normalizedPath}`
        : `posts/${normalizedPath}`;

      // Store only first 300 chars of content for search performance
      const contentPreview = content.substring(0, 300);
      return {
        group: category,
        slug: slug,
        frontmatter: data,
        content: contentPreview,
      };
    } else {
      return [];
    }
  });

  return getPaths.filter((page) => !page.frontmatter?.draft && page);
};

try {
  if (!fs.existsSync(JSON_FOLDER)) {
    fs.mkdirSync(JSON_FOLDER);
  }

  // Get all data from posts and blog folders
  const postsData = getData(POSTS_FOLDER, "posts");
  const blogData = fs.existsSync(BLOG_FOLDER) ? getData(BLOG_FOLDER, "blog") : [];
  const allData = [...postsData, ...blogData];

  fs.writeFileSync(`${JSON_FOLDER}/search.json`, JSON.stringify(allData));

  //console.log(`✅ 검색 인덱스 생성 완료`);
  //console.log(`   - Total: ${allData.length} items`);
//
  // Group by category
  const byCat = {};
  allData.forEach((item) => {
    if (!byCat[item.group]) byCat[item.group] = 0;
    byCat[item.group]++;
  });

  Object.entries(byCat).forEach(([cat, count]) => {
    console.log(`   - ${cat}: ${count} items`);
  });
} catch (err) {
  console.error(err);
}
