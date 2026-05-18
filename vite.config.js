import { defineConfig } from "vite";
import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const rawPort = process.env.PORT;
if (!rawPort) {
  throw new Error("PORT environment variable is required.");
}
const port = Number(rawPort);
if (Number.isNaN(port) || port <= 0) {
  throw new Error(`Invalid PORT: "${rawPort}"`);
}

const basePath = process.env.BASE_PATH || "/";

/**
 * Custom plugin: clean URLs for blog and project pages.
 *
 * Goal: visit /blog/<slug>  →  serve post.html      (slug read from URL by JS)
 *       visit /work/<slug>  →  serve project.html   (slug read from URL by JS)
 *
 * Dev:    A connect middleware rewrites the internal req.url so vite serves
 *         post.html / project.html, while the browser keeps the clean URL in
 *         the address bar (so location.pathname still has the slug).
 *
 * Build:  After the static build is written, copy dist/post.html into
 *         dist/blog/<slug>/index.html for every blog, and dist/project.html
 *         into dist/work/<slug>/index.html for every project. Asset URLs in
 *         those built HTML files are absolute (start with /assets/...) so
 *         copying preserves them.
 */
function cleanUrlsPlugin() {
  return {
    name: "clean-urls",
    configureServer(server) {
      server.middlewares.use((req, _res, next) => {
        try {
          const url = req.url || "/";
          const blogMatch  = url.match(/^\/blog\/([^/?#]+)\/?(\?.*)?$/);
          const workMatch  = url.match(/^\/work\/([^/?#]+)\/?(\?.*)?$/);
          if (blogMatch) req.url = "/post.html" + (blogMatch[2] || "");
          else if (workMatch) req.url = "/project.html" + (workMatch[2] || "");
        } catch {
          // fall through, never break the middleware chain
        }
        next();
      });
    },
    async closeBundle() {
      // Build-time fan-out only when an actual production build has happened.
      // We rely on `appType: "mpa"` putting post.html and project.html at the
      // root of the dist directory.
      const distDir = path.resolve(__dirname, "dist");
      const postSrc    = path.join(distDir, "post.html");
      const projectSrc = path.join(distDir, "project.html");
      if (!fs.existsSync(postSrc) || !fs.existsSync(projectSrc)) return;

      // Dynamic ESM import of the data — works in Node because the data files
      // are pure ESM with no DOM dependencies.
      const blogsMod    = await import("./data/blogs.js");
      const projectsMod = await import("./data/projects.js");
      const blogs    = blogsMod.blogs    || [];
      const projects = projectsMod.projects || [];

      const fanOut = (srcFile, sub, items) => {
        for (const item of items) {
          if (!item?.slug) continue;
          const dir = path.join(distDir, sub, item.slug);
          fs.mkdirSync(dir, { recursive: true });
          fs.copyFileSync(srcFile, path.join(dir, "index.html"));
        }
      };
      fanOut(postSrc,    "blog", blogs);
      fanOut(projectSrc, "work", projects);
    },
  };
}

export default defineConfig({
  base: basePath,
  root: __dirname,
  appType: "mpa",
  plugins: [cleanUrlsPlugin()],
  build: {
    outDir: path.resolve(__dirname, "dist"),
    emptyOutDir: true,
    rollupOptions: {
      input: {
        main: path.resolve(__dirname, "index.html"),
        about: path.resolve(__dirname, "about.html"),
        work: path.resolve(__dirname, "work.html"),
        blog: path.resolve(__dirname, "blog.html"),
        contact: path.resolve(__dirname, "contact.html"),
        sandbox: path.resolve(__dirname, "sandbox.html"),
        project: path.resolve(__dirname, "project.html"),
        post: path.resolve(__dirname, "post.html"),
      },
    },
  },
  server: {
    port,
    strictPort: true,
    host: "0.0.0.0",
    allowedHosts: true,
  },
  preview: {
    port,
    host: "0.0.0.0",
    allowedHosts: true,
  },
});
