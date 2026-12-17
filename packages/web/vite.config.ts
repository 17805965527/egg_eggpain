import fs from "node:fs";
import type { IncomingMessage, ServerResponse } from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";
import react from "@vitejs/plugin-react";
import { defineConfig, type Plugin } from "vite";
import svgr from "vite-plugin-svgr";

const isSingleBuild = process.env.VITE_SINGLE_BUILD === "1";
const isAppBuild = process.env.VITE_APP_BUILD === "1" || isSingleBuild;
const DATA_FILE = fileURLToPath(new URL(".data/app-data.json", import.meta.url));

const handleDataRequest = (req: IncomingMessage, res: ServerResponse, next: () => void) => {
	res.setHeader("Content-Type", "application/json; charset=utf-8");
	if (req.method === "GET") {
		let content = "{}";
		try {
			if (fs.existsSync(DATA_FILE)) content = fs.readFileSync(DATA_FILE, "utf-8");
		} catch {
			content = "{}";
		}
		res.end(content);
		return;
	}
	if (req.method === "POST") {
		let body = "";
		req.on("data", (chunk) => {
			body += chunk;
		});
		req.on("end", () => {
			try {
				const parsed: unknown = JSON.parse(body);
				if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) {
					throw new Error("invalid payload");
				}
				fs.mkdirSync(path.dirname(DATA_FILE), { recursive: true });
				fs.writeFileSync(DATA_FILE, JSON.stringify(parsed, null, 2), "utf-8");
				res.end(JSON.stringify({ ok: true }));
			} catch (error) {
				res.statusCode = 400;
				res.end(JSON.stringify({ ok: false, error: String(error) }));
			}
		});
		return;
	}
	next();
};

const appDataSyncPlugin = (): Plugin => ({
	name: "app-data-sync",
	configureServer(server) {
		server.middlewares.use("/__sync/data", handleDataRequest);
	},
	configurePreviewServer(server) {
		server.middlewares.use("/__sync/data", handleDataRequest);
	},
});

// https://vitejs.dev/config/
export default defineConfig({
	base: isAppBuild ? "./" : "/",
	define: { __APP_BUILD__: JSON.stringify(isAppBuild) },
	plugins: [appDataSyncPlugin(), react({ jsxImportSource: "@emotion/react" }), svgr()],
	server: {
		host: "0.0.0.0",
		port: 4444,
		https:
			process.env.PWA_HTTPS === "1"
				? {
						key: fs.readFileSync(fileURLToPath(new URL(".cert/key.pem", import.meta.url))),
						cert: fs.readFileSync(fileURLToPath(new URL(".cert/cert.pem", import.meta.url))),
					}
				: undefined,
	},
	resolve: {
		alias: {
			"@": path.resolve(__dirname, "./src"),
		},
	},
	build: {
		outDir: isSingleBuild ? ".single-build" : isAppBuild ? path.resolve(__dirname, "../../app") : "dist",
		emptyOutDir: true,
		chunkSizeWarningLimit: 4096,
		assetsInlineLimit: isSingleBuild ? 100000000 : undefined,
		cssCodeSplit: !isSingleBuild,
		rollupOptions: {
			output: {
				manualChunks: isSingleBuild
					? undefined
					: {
							react: ["react", "react-dom", "react-router-dom"],
							antd: ["antd", "@ant-design/icons", "dayjs"],
							dexie: ["dexie"],
							slate: ["slate", "slate-history", "slate-react"],
							faker: ["@faker-js/faker"],
							i18n: [
								"i18next",
								"i18next-browser-languagedetector",
								"i18next-http-backend",
								"react-i18next",
							],
							"pinyin-pro": ["pinyin-pro"],
						},
				inlineDynamicImports: isSingleBuild || undefined,
			},
		},
	},
});
