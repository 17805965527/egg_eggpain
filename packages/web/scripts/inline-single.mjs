import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url));
const buildDir = path.resolve(root, ".single-build");
const inputFile = path.join(buildDir, "index.html");
const outputFile = path.resolve(root, "../../index.html");

let html = fs.readFileSync(inputFile, "utf8");

html = html.replace(/<script[^>]*src="https:\/\/(?:pagead2|www\.googletagmanager)[^"]*"[^>]*>\s*<\/script>/g, "");
html = html.replace(/<script>\s*window\.dataLayer[\s\S]*?<\/script>/g, "");
html = html.replace(/<link rel="modulepreload"[^>]*>/g, "");
html = html.replace(/<link rel="manifest"[^>]*>/g, "");
html = html.replace(/<link rel="apple-touch-icon"[^>]*>/g, "");
html = html.replace(/<link rel="icon"[^>]*>/g, "");

html = html.replace(/<link rel="stylesheet"[^>]*href="([^"]+)"[^>]*>/g, (_match, href) => {
	const file = path.resolve(buildDir, href.replace(/^\.\//, ""));
	const css = fs.readFileSync(file, "utf8");
	return `<style>${css}</style>`;
});

html = html.replace(/<script type="module"[^>]*src="([^"]+)"[^>]*><\/script>/g, (_match, src) => {
	const file = path.resolve(buildDir, src.replace(/^\.\//, ""));
	const js = fs.readFileSync(file, "utf8").replace(/<\/script>/g, "<\\/script>");
	return `<script type="module">${js}</script>`;
});

fs.writeFileSync(outputFile, html, "utf8");
console.log(`已生成单文件 ${outputFile}（${(Buffer.byteLength(html) / 1024 / 1024).toFixed(2)} MB）`);
