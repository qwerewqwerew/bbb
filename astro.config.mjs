import mdx from "@astrojs/mdx";
import react from "@astrojs/react";
import sitemap from "@astrojs/sitemap";
import tailwindcss from "@tailwindcss/vite";
import vercel from "@astrojs/vercel";
import AutoImport from "astro-auto-import";
import expressiveCode from "astro-expressive-code";
import { defineConfig } from "astro/config";
import remarkCollapse from "remark-collapse";
import remarkToc from "remark-toc";
import sharp from "sharp";
import { fileURLToPath } from "url";
import path from "path";
import config from "./src/config/config.json";

// 빌드 전 필요한 테마 및 검색 데이터 생성 (Vercel 배포 시 자동 실행 보장)
import "./scripts/themeGenerator.js";
import "./scripts/jsonGenerator.js";

const __dirname = fileURLToPath(new URL(".", import.meta.url));

// https://astro.build/config
export default defineConfig({
  output: "static",
  adapter: vercel({
    webAnalytics: {
      enabled: true,
    },
    imagesConfig: {
      sizes: [320, 480, 640, 750, 828, 1080, 1200, 1920, 2048, 3840],
      domains: [],
    },
    imageService: true,
  }),
  site: config.site.base_url ? config.site.base_url : "https://coalacoding.com",
  base: config.site.base_path ? config.site.base_path : "/",
  trailingSlash: config.site.trailing_slash ? "always" : "never",
  image: { service: sharp() },
  vite: {
    plugins: [
      // EC(Expressive Code) CSS를 Tailwind v4 파서가 처리하지 못하는 문제 우회
      // pre: EC CSS를 임시로 빈 CSS로 대체 → Tailwind 통과 → post: 원본 복원
      (() => {
        const ecCssStore = new Map();
        return [
          {
            name: "ec-tailwind-bypass:pre",
            enforce: "pre",
            transform(code, id) {
              // _astro/ec.xxxx.css 형태뿐 아니라 expressive-code 관련 CSS를 폭넓게 매칭
              if (id.includes("expressive-code") || /ec\.\w+\.css/.test(id)) {
                ecCssStore.set(id, code);
                return { code: "/* ec-bypass */", map: null };
              }
            },
          },
          {
            name: "ec-tailwind-bypass:post",
            enforce: "post",
            transform(code, id) {
              if (ecCssStore.has(id)) {
                const original = ecCssStore.get(id);
                ecCssStore.delete(id);
                return { code: original, map: null };
              }
            },
          },
        ];
      })(),
      tailwindcss(),
    ],
    resolve: {
      alias: {
        "@files": path.join(__dirname, "src/content/files"),
        "@imgs": path.join(__dirname, "src/content/files/imgs"),
        "@json": path.join(__dirname, ".json"),
      },
    },
  },
  integrations: [
    react(),
    sitemap(),
    AutoImport({
      imports: ["@/layouts/shortcodes/Button", "@/layouts/shortcodes/Accordion", "@/layouts/shortcodes/Notice", "@/layouts/shortcodes/Video", "@/layouts/shortcodes/Youtube", "@/layouts/shortcodes/Tabs", "@/layouts/shortcodes/Tab", "@/layouts/shortcodes/TabItem", "@/layouts/shortcodes/Badge", "@/layouts/shortcodes/Grid", "@/layouts/shortcodes/LinkButton", "@/layouts/shortcodes/REST", "@/layouts/shortcodes/Steps", "@/layouts/shortcodes/Link"],
    }),
    expressiveCode({
      defaultProps: { wrap: true },
      themes: ["github-light", "github-dark"],
      themeCssSelector: (theme) =>
        theme.name === "github-light" ? ":root" : ".dark",
      styleOverrides: {
        gutterBorderWidth: "0",
      },
      plugins: [
        {
          name: "line-numbers",
          hooks: {
            preprocessCode({ codeBlock, addGutterElement }) {
              const lang = (codeBlock.language || "").toLowerCase();
              if (lang === "text" || lang === "txt") return;
              addGutterElement({
                renderPhase: "normal",
                renderLine: ({ lineIndex }) => ({
                  type: "element",
                  tagName: "span",
                  properties: {},
                  children: [{ type: "text", value: String(lineIndex + 1) }],
                }),
              });
            },
          },
        },
      ],
    }),
    mdx(),
  ],
  markdown: {
    remarkPlugins: [remarkToc, [remarkCollapse, { test: "Table of contents" }]],
    extendDefaultPlugins: true,
  },
});

