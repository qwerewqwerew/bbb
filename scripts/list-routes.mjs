import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const contentPath = path.join(__dirname, "../src/content");

// Collection routing patterns
const routePatterns = {
  ai: "/ai",
  css: "/css",
  html: "/html",
  js: "/js",
  python: "/python",
  react: "/react",
  ui: "/ui",
  pages: "/:slug",
};

function getRoutes(dir, collection = "") {
  const routes = [];
  const entries = fs.readdirSync(dir, { withFileTypes: true });

  entries.forEach((entry) => {
    const fullPath = path.join(dir, entry.name);

    if (entry.isFile() && (entry.name.endsWith(".md") || entry.name.endsWith(".mdx"))) {
      const slug = entry.name.replace(/\.(md|mdx)$/, "");

      // Skip index and files starting with dash
      if (slug === "index" || slug.startsWith("-")) return;

      const pattern = routePatterns[collection] || `/${collection}`;
      const route = `${pattern}/${slug}`;
      routes.push({ file: `${collection}/${slug}`, route });
    } else if (entry.isDirectory() && !entry.name.startsWith(".") && entry.name !== "img" && entry.name !== "images") {
      const subRoutes = getRoutes(fullPath, collection || entry.name);
      routes.push(...subRoutes);
    }
  });

  return routes;
}

// Main execution
const collections = fs.readdirSync(contentPath, { withFileTypes: true })
  .filter((f) => f.isDirectory())
  .map((f) => f.name);

console.log("\n📄 @/content 라우팅 리스트\n");

const allRoutes = [];
collections.forEach((collection) => {
  const collectionPath = path.join(contentPath, collection);
  const routes = getRoutes(collectionPath, collection);

  if (routes.length > 0) {
    console.log(`\n📁 ${collection}/`);
    console.log("─".repeat(60));
    routes.forEach(({ file, route }) => {
      console.log(`  ${file.padEnd(40)} → ${route}`);
    });
    allRoutes.push(...routes);
  }
});

console.log("\n" + "═".repeat(60));
console.log(`✓ 총 ${allRoutes.length}개의 라우트\n`);
