// contents 폴더 자동 처리 스크립트
import fs from "fs";
import path from "path";

const projectRoot = process.cwd();
const codePath = path.join(projectRoot, "src/content/posts");

// 스캔할 폴더 목록 (src/content/posts 기준 최상위 폴더)
const folders = ["ai", "backend", "etc", "js", "webPub"];

function scanDirectory(dirPath) {
  const meta = {
    label: path.basename(dirPath).charAt(0).toUpperCase() + path.basename(dirPath).slice(1),
    collapsed: false,
    items: [],
  };

  const entries = fs.readdirSync(dirPath, { withFileTypes: true });
  let hasContent = false;

  for (const entry of entries) {
    if (entry.isFile() && (entry.name.endsWith(".mdx") || entry.name.endsWith(".md"))) {
      if (entry.name !== "index.mdx" && entry.name !== "index.md") {
        const fileName = entry.name.replace(/\.(mdx|md)$/, "");
        meta.items.push(fileName);
        hasContent = true;
      }
    }
  }

  for (const entry of entries) {
    if (entry.isDirectory()) {
      if (!entry.name.startsWith(".") && entry.name !== "img" && entry.name !== "images") {
        const fullSubPath = path.join(dirPath, entry.name);
        const subMeta = scanDirectory(fullSubPath);
        if (subMeta.items.length > 0) {
          meta.items.push({
            label: subMeta.label,
            collapsed: subMeta.collapsed,
            items: subMeta.items.map(item => {
              if (typeof item === 'string') {
                return entry.name + "/" + item;
              }
              return item;
            })
          });
          hasContent = true;
        }
      }
    }
  }

  meta.items = [...new Set(meta.items)];

  if (hasContent) {
    const metaPath = path.join(dirPath, "_meta.json");
    if (!fs.existsSync(metaPath)) {
      fs.writeFileSync(metaPath, JSON.stringify(meta, null, 2), "utf-8");
    }
  }

  return meta;
}

// 모든 폴더 스캔
for (const folder of folders) {
  const folderPath = path.join(codePath, folder);

  if (fs.existsSync(folderPath)) {
    // Before scanning, remove any existing auto-generated _meta.json to start fresh
    // But we might want to keep manually edited ones?
    // For now, let's just run. The script won't overwrite if it exists.
    scanDirectory(folderPath);
  } else {
    console.log(`⚠️ ${folder} 폴더가 없습니다.`);
  }
}