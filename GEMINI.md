# Gemini Project Context: Coalacoding Blog

This document provides context for the Coalacoding blog project to assist with development and maintenance tasks.

## Project Overview

- **Purpose**: A personal technology blog built with the Astro framework.
- **URL**: [https://coalacoding.com](https://coalacoding.com)
- **Primary Technologies**:
    - **Framework**: [Astro](https://astro.build/) (Static Site Generator)
    - **UI Components**: [React](https://react.dev/) (used within Astro)
    - **Content**: [MDX](https://mdxjs.com/) for authoring posts with embedded components.
    - **Styling**: [Tailwind CSS](https://tailwindcss.com/) with a custom theme configuration.
    - **Language**: [TypeScript](https://www.typescriptlang.org/).
- **Architecture**:
    - The site is statically generated.
    - Content is sourced from `.mdx` files located in the `src/content/` directory.
    - Reusable UI elements, layouts, and MDX shortcodes are in `src/layouts/`.
    - Global site and theme configurations are managed in `src/config/`.
    - A custom script (`scripts/themeGenerator.js`) generates CSS variables from `src/config/theme.json`.

## Building and Running

The following npm scripts are essential for development:

-   **`npm run dev`**: Starts the Astro development server with live-reloading. Also watches for changes in theme and JSON configuration files.
-   **`npm run build`**: Builds the static site for production. This includes running the theme and JSON generation scripts.
-   **`npm run preview`**: Serves the production build locally for testing.
-   **`npm run check`**: Runs TypeScript type checking across the project.
-   **`npm run format`**: Formats all code in the `./src` directory using Prettier.

## Development Conventions

-   **Content Creation**:
    -   Blog posts are created as `.mdx` files inside subdirectories of `src/content/posts/`.
    -   The only required frontmatter field for a post is `title`.
-   **Styling**:
    -   The project uses **Tailwind CSS**.
    -   Custom theme properties (colors, fonts) are defined in `tailwind.config.js`.
    -   Dark mode is enabled and uses the `class` strategy.
-   **Shortcodes**:
    -   The project heavily utilizes MDX shortcodes for common UI components like `Button`, `Notice`, `Accordion`, etc.
    -   These are located in `src/layouts/shortcodes/` and are automatically imported into `.mdx` files.
-   **Path Aliases**:
    -   The `tsconfig.json` defines several convenient path aliases for imports:
        -   `@/components/*` -> `src/layouts/components/*`
        -   `@/shortcodes/*` -> `src/layouts/shortcodes/*`
        -   `@/config/*` -> `src/config/*`
        -   `@/*` -> `src/*`
        -   `@imgs/*` -> `src/content/files/imgs/*`
-   **Code Quality**:
    -   **Prettier** is used for code formatting. Run `npm run format` to apply it.
    -   **TypeScript** is used for type safety. Run `npm run check` to verify types.
