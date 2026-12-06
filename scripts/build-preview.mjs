import { build } from "esbuild";
import { readFile, writeFile, mkdir } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const result = await build({
  absWorkingDir: root,
  entryPoints: ["src/preview.tsx"],
  bundle: true,
  write: false,
  minify: true,
  jsx: "automatic",
  define: { "process.env.NODE_ENV": '"production"' },
  plugins: [{
    name: "local-preview-router",
    setup(builder) {
      builder.onResolve({ filter: /^next\/(link|navigation)$/ }, (args) => ({ path: args.path, namespace: "preview" }));
      builder.onLoad({ filter: /.*/, namespace: "preview" }, (args) => ({
        resolveDir: root,
        loader: "js",
        contents: args.path === "next/link" ? `
          import React from 'react';
          export default function Link({href, children, ...props}) {
            return React.createElement('a', {...props, href: '#' + href}, children);
          }
        ` : `
          import {useSyncExternalStore} from 'react';
          function subscribe(callback) {
            window.addEventListener('hashchange', callback);
            return () => window.removeEventListener('hashchange', callback);
          }
          export function usePathname() {
            return useSyncExternalStore(subscribe, () => location.hash.slice(1) || '/', () => '/');
          }
        `,
      }));
    },
  }],
});

const css = (await readFile(resolve(root, "src/app/globals.css"), "utf8"))
  .replace('@import "tailwindcss";', "")
  .replace(/@theme inline\s*\{[\s\S]*?\}/, "");
const code = result.outputFiles[0].text.replace(/<\/script/gi, "<\\/script");
const html = `<!DOCTYPE html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>赛博黄历 · 日子慢慢，好事发生</title><style>${css}</style></head><body><div id="root"></div><script>${code}</script></body></html>`;
await mkdir(resolve(root, "preview"), { recursive: true });
await writeFile(resolve(root, "preview/index.html"), html);
console.log("已生成 preview/index.html，可直接用浏览器打开。");
