import { glob } from "astro/loaders";
import { defineCollection } from "astro:content";
import { z } from "astro/zod";

// Blog collection schema (original theme)
const blogCollection = defineCollection({
  loader: glob({ pattern: "**/*.{md,mdx}", base: "src/content/blog" }),
  schema: z.object({
    title: z.string(),
    meta_title: z.string().optional(),
    description: z.string().optional(),
    date: z.coerce.date().optional(),
    image: z.string().optional(),
    author: z.string().default("Admin"),
    categories: z.array(z.string()).default(() => ["others"]),
    tags: z.array(z.string()).default(() => ["others"]),
    draft: z.boolean().optional(),
  }),
});

// Posts collection schema (custom)
const postsCollection = defineCollection({
  loader: glob({ pattern: ["**/*.{md,mdx}", "!**/WORK.md"], base: "src/content/posts" }),
  schema: z
    .object({
      title: z.string(),
    })
    .catchall(z.any()),
});

export const collections = {
  blog: blogCollection,
  posts: postsCollection,
};
