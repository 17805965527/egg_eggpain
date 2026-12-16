import { getToken } from "@/auth/api";
import { STORAEG_UPDATE_KEY, storageEventEmitter } from "./atomWithStorage";

const STATE_URL = "/api/state";
const VERSION_KEY = "wx-lan-sync-version";
const POLL_INTERVAL = 3000;
const PUSH_DELAY = 300;

type StateMap = Record<string, string>;
type RemoteState = { version?: number; state?: StateMap };

let localVersion = Number(localStorage.getItem(VERSION_KEY) ?? 0);
let applyingRemote = false;
let pushTimer: number | undefined;

const collectState = (): StateMap => {
	const state: StateMap = {};
	for (let i = 0; i < localStorage.length; i += 1) {
		const key = localStorage.key(i);
		if (!key || key === VERSION_KEY || key.startsWith("wx-auth")) continue;
		if (key.startsWith("__BEACON") || key.startsWith("pagecategory;") || key.startsWith("dt_task"))
			continue;
		state[key] = localStorage.getItem(key) ?? "";
	}
	return state;
};

const saveVersion = (version: number) => {
	localVersion = version;
	localStorage.setItem(VERSION_KEY, String(version));
};

const authHeaders = (): Record<string, string> => {
	const token = getToken();
	return token ? { Authorization: `Bearer ${token}` } : {};
};

const pushState = async () => {
	if (applyingRemote) return;
	try {
		const response = await fetch(STATE_URL, {
			method: "POST",
			headers: { "Content-Type": "application/json", ...authHeaders() },
			body: JSON.stringify({ state: collectState() }),
		});
		const data = (await response.json()) as { ok?: boolean; version?: number };
		if (data.ok && typeof data.version === "number") saveVersion(data.version);
	} catch {
		// 局域网同步不可用时保持本地模式
	}
};

const schedulePush = () => {
	window.clearTimeout(pushTimer);
	pushTimer = window.setTimeout(() => {
		void pushState();
	}, PUSH_DELAY);
};

const pullState = async () => {
	if (applyingRemote) return;
	try {
		const response = await fetch(STATE_URL, { cache: "no-store", headers: authHeaders() });
		const data = (await response.json()) as RemoteState;
		const remoteVersion = Number(data.version ?? 0);
		const remoteState = data.state ?? {};

		if (remoteVersion <= localVersion) return;
		if (JSON.stringify(remoteState) === JSON.stringify(collectState())) {
			saveVersion(remoteVersion);
			return;
		}

		applyingRemote = true;
		for (let i = localStorage.length - 1; i >= 0; i -= 1) {
			const key = localStorage.key(i);
			if (!key || key === VERSION_KEY) continue;
			if (!(key in remoteState)) localStorage.removeItem(key);
		}
		for (const [key, value] of Object.entries(remoteState)) {
			if (key !== VERSION_KEY) localStorage.setItem(key, value);
		}
		saveVersion(remoteVersion);
		window.location.reload();
	} catch {
		// 局域网同步不可用时保持本地模式
	}
};

export const startLanSync = () => {
	storageEventEmitter.addEventListener(STORAEG_UPDATE_KEY, schedulePush);
	window.setTimeout(() => {
		void pullState().then(() => pushState());
	}, 300);
	window.setInterval(() => {
		void pullState();
	}, POLL_INTERVAL);
};
