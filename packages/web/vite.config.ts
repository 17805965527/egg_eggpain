import fs from "node:fs";
import type { IncomingMessage, ServerResponse } from "node:http";
import path from "node:path";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import svgr from "vite-plugin-svgr";

type MiddlewareServer = {
	middlewares: {
		use: (handler: (req: IncomingMessage, res: ServerResponse, next: () => void) => void) => void;
	};
};

const SHARED_STATE_FILE = path.resolve(__dirname, ".data/shared-state.json");

const readSharedState = () => {
	if (!fs.existsSync(SHARED_STATE_FILE)) return { version: 0, state: {} };
	try {
		return JSON.parse(fs.readFileSync(SHARED_STATE_FILE, "utf8"));
	} catch {
		return { version: 0, state: {} };
	}
};

const readRequestBody = (req: IncomingMessage) =>
	new Promise<string>((resolve, reject) => {
		let body = "";
		req.on("data", (chunk) => {
			body += chunk;
			if (body.length > 5_000_000) reject(new Error("request too large"));
		});
		req.on("end", () => resolve(body));
		req.on("error", reject);
	});

const attachStateSync = (server: MiddlewareServer) => {
	server.middlewares.use((req, res, next) => {
		if (!req.url?.startsWith("/api/state")) {
			next();
			return;
		}

		res.setHeader("Content-Type", "application/json; charset=utf-8");
		res.setHeader("Cache-Control", "no-store");

		if (req.method === "GET") {
			res.end(JSON.stringify(readSharedState()));
			return;
		}

		if (req.method === "POST") {
			readRequestBody(req)
				.then((body) => {
					const incoming = JSON.parse(body);
					const state = incoming.state ?? incoming;
					const current = readSharedState();

					if (JSON.stringify(current.state) === JSON.stringify(state)) {
						res.end(JSON.stringify({ ok: true, version: current.version }));
						return;
					}

					const version = Date.now();
					fs.mkdirSync(path.dirname(SHARED_STATE_FILE), { recursive: true });
					fs.writeFileSync(SHARED_STATE_FILE, JSON.stringify({ version, state }, null, 2));
					res.end(JSON.stringify({ ok: true, version }));
				})
				.catch(() => {
					res.statusCode = 400;
					res.end(JSON.stringify({ ok: false }));
				});
			return;
		}

		res.statusCode = 405;
		res.end(JSON.stringify({ ok: false }));
	});
};

const lanStateSyncPlugin = () => ({
	name: "lan-state-sync",
	configureServer: attachStateSync,
	configurePreviewServer: attachStateSync,
});

// https://vitejs.dev/config/
export default defineConfig({
	plugins: [
		react({ jsxImportSource: "@emotion/react" }),
		svgr(),
		lanStateSyncPlugin(),
	],
	server: {
		host: true,
		port: 4444,
	},
	resolve: {
		alias: {
			"@": path.resolve(__dirname, "./src"),
		},
	},
	build: {
		chunkSizeWarningLimit: 1024,
		rollupOptions: {
			output: {
				manualChunks: {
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
			},
		},
	},
});
