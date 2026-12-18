import { defineConfig } from "vite";
import { fileURLToPath } from "node:url";
import ejs from "ejs";

const resolvePath = (path) =>
  fileURLToPath(new URL(path, import.meta.url));

export default defineConfig({
  root: resolvePath("./src/"),
  base: "./",
  publicDir: resolvePath("./public/"),

  plugins: [
    {
      name: "ejs-templates",
      transformIndexHtml: {
        order: "pre",

        handler(html, context) {
          return ejs.render(html, {}, {
            filename: context.filename
          });
        }
      }
    }
  ],

  server: {
    port: 5173,
    open: true
  },

  preview: {
    port: 4173
  },

  build: {
    outDir: resolvePath("./dist/"),
    emptyOutDir: true,
    sourcemap: true,

    rollupOptions: {
      input: {
        home: resolvePath("./src/index.html"),
        courses: resolvePath("./src/list.html"),
        details: resolvePath("./src/details.html"),
        enrollment: resolvePath("./src/form.html")
      }
    }
  }
});