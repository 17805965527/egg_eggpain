import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const DIR = path.dirname(fileURLToPath(import.meta.url));

export const SERVER_DIR = path.resolve(DIR, "..");
export const DATA_DIR = path.join(SERVER_DIR, "data");
export const ACCOUNTS_FILE = path.join(DATA_DIR, "accounts.json");
export const SHARED_STATE_FILE = path.join(DATA_DIR, "shared-state.json");
export const WEB_DIST = path.resolve(SERVER_DIR, "../web/dist");

export const DURATION_MONTHS = {
	"1m": 1,
	"3m": 3,
	"6m": 6,
	"1y": 12,
};

const AUTH_SECRET = process.env.AUTH_SECRET || "wechat-online-demo-secret-change-me";

export const ensureData = () => {
	fs.mkdirSync(DATA_DIR, { recursive: true });
	if (!fs.existsSync(ACCOUNTS_FILE)) {
		fs.writeFileSync(ACCOUNTS_FILE, JSON.stringify({ users: [] }, null, 2));
	}
};

export const readAccounts = () => {
	ensureData();
	try {
		return JSON.parse(fs.readFileSync(ACCOUNTS_FILE, "utf8"));
	} catch {
		return { users: [] };
	}
};

export const writeAccounts = (data) => {
	ensureData();
	fs.writeFileSync(ACCOUNTS_FILE, JSON.stringify(data, null, 2));
};

export const readSharedState = () => {
	ensureData();
	if (!fs.existsSync(SHARED_STATE_FILE)) return { version: 0, state: {} };
	try {
		return JSON.parse(fs.readFileSync(SHARED_STATE_FILE, "utf8"));
	} catch {
		return { version: 0, state: {} };
	}
};

export const writeSharedState = (data) => {
	ensureData();
	fs.writeFileSync(SHARED_STATE_FILE, JSON.stringify(data, null, 2));
};

export const addMonths = (from, months) => {
	const date = new Date(from);
	date.setMonth(date.getMonth() + months);
	return date.getTime();
};

export const hashPassword = (password, salt = crypto.randomBytes(16).toString("hex")) => {
	const hash = crypto.scryptSync(password, salt, 64).toString("hex");
	return `scrypt:${salt}:${hash}`;
};

export const verifyPassword = (password, stored) => {
	const [algorithm, salt, expected] = String(stored).split(":");
	if (algorithm !== "scrypt" || !salt || !expected) return false;
	const actual = crypto.scryptSync(password, salt, 64);
	const expectedBuffer = Buffer.from(expected, "hex");
	return actual.length === expectedBuffer.length && crypto.timingSafeEqual(actual, expectedBuffer);
};

const sign = (payload) =>
	crypto.createHmac("sha256", AUTH_SECRET).update(payload).digest("base64url");

export const createToken = (username, expiresAt) => {
	const payload = Buffer.from(
		JSON.stringify({ username, exp: expiresAt, iat: Date.now() }),
	).toString("base64url");
	return `${payload}.${sign(payload)}`;
};

export const parseToken = (token) => {
	const [payload, signature] = String(token).split(".");
	if (!payload || !signature) return null;
	if (signature !== sign(payload)) return null;
	try {
		const data = JSON.parse(Buffer.from(payload, "base64url").toString("utf8"));
		if (!data.username || !data.exp) return null;
		return data;
	} catch {
		return null;
	}
};
