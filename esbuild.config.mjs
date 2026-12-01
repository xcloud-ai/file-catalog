import esbuild from "esbuild";
import process from "process";
import { readFileSync } from "fs";

const manifest = JSON.parse(readFileSync("manifest.json", "utf8"));
const banner = {
  js: `/*
 * ${manifest.name} v${manifest.version} — built from main.ts via esbuild
 * 请勿直接编辑 main.js；修改 main.ts 后执行 npm run build
 */`,
};
const prod = process.argv[2] === "production";

const context = await esbuild.context({
  banner,
  entryPoints: ["main.ts"],
  bundle: true,
  external: ["obsidian", "electron", "codemirror", "@codemirror/*", "@lezer/*"],
  format: "cjs",
  target: "es2018",
  logLevel: "info",
  sourcemap: prod ? false : "inline",
  treeShaking: true,
  outfile: process.env.OUTFILE || "main.js",
  minify: prod,
});

if (prod) {
  await context.rebuild();
  await context.dispose();
} else {
  await context.watch();
}
