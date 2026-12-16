import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { extname } from "node:path";
import {
	DURATION_MONTHS,
	WEB_DIST,
	addMonths,
	createToken,
	ensureData,
	parseToken,
	readAccounts,
	readSharedState,
	verifyPassword,
	writeAccounts,
	writeSharedState,
} from "./lib.mjs";

const PORT = Number(process.env.PORT || 4300);
const AUTH_ENABLED = process.env.AUTH_ENABLED === "true";

const MIME_TYPES = {
	".html": "text/html; charset=utf-8",
	".js": "text/javascript; charset=utf-8",
	".css": "text/css; charset=utf-8",
	".json": "application/json; charset=utf-8",
	".webmanifest": "application/manifest+json; charset=utf-8",
	".svg": "image/svg+xml",
	".png": "image/png",
	".jpg": "image/jpeg",
	".jpeg": "image/jpeg",
	".gif": "image/gif",
	".ico": "image/x-icon",
	".woff": "font/woff",
	".woff2": "font/woff2",
};

ensureData();

const sendJson = (res, status, data) => {
	res.statusCode = status;
	res.setHeader("Content-Type", "application/json; charset=utf-8");
	res.setHeader("Cache-Control", "no-store");
	res.end(JSON.stringify(data));
};

const readBody = (req) =>
	new Promise((resolve, reject) => {
		let body = "";
		req.on("data", (chunk) => {
			body += chunk;
			if (body.length > 5_000_000) reject(new Error("request too large"));
		});
		req.on("end", () => {
			try {
				resolve(body ? JSON.parse(body) : {});
			} catch {
				reject(new Error("invalid json"));
			}
		});
		req.on("error", reject);
	});

const getTokenFromRequest = (req) => {
	const header = req.headers.authorization || "";
	return header.startsWith("Bearer ") ? header.slice(7) : "";
};

const getActiveAccount = (req) => {
	if (!AUTH_ENABLED) return { user: null, error: null };
	const data = parseToken(getTokenFromRequest(req));
	if (!data || data.exp <= Date.now()) return { user: null, error: "LOGIN_REQUIRED" };
	const accounts = readAccounts();
	const user = accounts.users.find((item) => item.username === data.username);
	if (!user || user.status !== "active") return { user: null, error: "LOGIN_REQUIRED" };
	if (!user.expiresAt || user.expiresAt <= Date.now()) return { user: null, error: "EXPIRED" };
	return { user, error: null };
};

const handleAuth = async (req, res, pathname) => {
	if (pathname === "/api/auth/login" && req.method === "POST") {
		const body = await readBody(req);
		const accounts = readAccounts();
		const user = accounts.users.find((item) => item.username === body.username);
		if (!user || !verifyPassword(body.password || "", user.passwordHash)) {
			sendJson(res, 401, { ok: false, code: "INVALID_CREDENTIALS" });
			return;
		}
		if (user.status !== "active") {
			sendJson(res, 403, { ok: false, code: "DISABLED" });
			return;
		}

		const now = Date.now();
		if (!user.activatedAt) {
			const months = DURATION_MONTHS[user.duration] ?? 1;
			user.activatedAt = now;
			user.expiresAt = addMonths(now, months);
			writeAccounts(accounts);
		}
		if (user.expiresAt <= now) {
			sendJson(res, 403, { ok: false, code: "EXPIRED", expiresAt: user.expiresAt });
			return;
		}

		sendJson(res, 200, {
			ok: true,
			token: createToken(user.username, user.expiresAt),
			expiresAt: user.expiresAt,
		});
		return;
	}

	if (pathname === "/api/auth/verify" && req.method === "POST") {
		const { error, user } = getActiveAccount(req);
		if (error) {
			sendJson(res, 401, { ok: false, code: error });
			return;
		}
		sendJson(res, 200, { ok: true, username: user.username, expiresAt: user.expiresAt });
		return;
	}

	sendJson(res, 404, { ok: false, code: "NOT_FOUND" });
};

const handleState = async (req, res) => {
	if (AUTH_ENABLED) {
		const { error } = getActiveAccount(req);
		if (error) {
			sendJson(res, 401, { ok: false, code: error });
			return;
		}
	}

	if (req.method === "GET") {
		sendJson(res, 200, readSharedState());
		return;
	}

	if (req.method === "POST") {
		const body = await readBody(req);
		const state = body.state ?? body;
		const current = readSharedState();
		if (JSON.stringify(current.state) === JSON.stringify(state)) {
			sendJson(res, 200, { ok: true, version: current.version });
			return;
		}
		const version = Date.now();
		writeSharedState({ version, state });
		sendJson(res, 200, { ok: true, version });
		return;
	}

	sendJson(res, 405, { ok: false, code: "METHOD_NOT_ALLOWED" });
};

const serveStatic = (req, res, pathname) => {
	const relativePath = decodeURIComponent(pathname === "/" ? "/index.html" : pathname);
	const filePath = path.join(WEB_DIST, relativePath);
	if (!filePath.startsWith(WEB_DIST) || !fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
		const fallback = path.join(WEB_DIST, "index.html");
		if (!fs.existsSync(fallback)) {
			sendJson(res, 404, { ok: false, code: "BUILD_NOT_FOUND" });
			return;
		}
		res.statusCode = 200;
		res.setHeader("Content-Type", MIME_TYPES[".html"]);
		res.end(fs.readFileSync(fallback));
		return;
	}
	res.statusCode = 200;
	res.setHeader("Content-Type", MIME_TYPES[extname(filePath)] || "application/octet-stream");
	res.end(fs.readFileSync(filePath));
};

const server = http.createServer(async (req, res) => {
	res.setHeader("Access-Control-Allow-Origin", "*");
	res.setHeader("Access-Control-Allow-Methods", "GET,POST,OPTIONS");
	res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization");
	if (req.method === "OPTIONS") {
		res.statusCode = 204;
		res.end();
		return;
	}

	const pathname = new URL(req.url || "/", "http://localhost").pathname;
	try {
		if (pathname.startsWith("/api/auth/")) {
			await handleAuth(req, res, pathname);
			return;
		}
		if (pathname === "/api/state") {
			await handleState(req, res);
			return;
		}
		serveStatic(req, res, pathname);
	} catch {
		sendJson(res, 400, { ok: false, code: "BAD_REQUEST" });
	}
});

server.listen(PORT, () => {
	console.log(`wechat-online server listening on http://localhost:${PORT}`);
	console.log(`AUTH_ENABLED=${AUTH_ENABLED ? "true" : "false"}`);
});
