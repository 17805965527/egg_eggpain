import { hashAssetsDB } from "../db";

const API_PATH = "/__sync/data";

type AssetRecord = { table: "images" | "files"; dataUrl: string };
type RemoteSnapshot = {
	storage?: Record<string, string>;
	assets?: Record<string, AssetRecord>;
	[key: string]: unknown;
};

let pushTimer: ReturnType<typeof setTimeout> | undefined;

const collectStorage = () => {
	const data: Record<string, string> = {};
	for (let i = 0; i < localStorage.length; i++) {
		const key = localStorage.key(i);
		if (key) data[key] = localStorage.getItem(key) ?? "";
	}
	return data;
};

const fileToDataUrl = (file: File) =>
	new Promise<string>((resolve, reject) => {
		const reader = new FileReader();
		reader.onload = () => resolve(String(reader.result));
		reader.onerror = () => reject(reader.error);
		reader.readAsDataURL(file);
	});

const collectAssets = async () => {
	const assets: Record<string, AssetRecord> = {};
	const [images, files] = await Promise.all([
		hashAssetsDB.images.toArray(),
		hashAssetsDB.files.toArray(),
	]);
	for (const item of images) {
		assets[item.id] = { table: "images", dataUrl: await fileToDataUrl(item.file) };
	}
	for (const item of files) {
		assets[item.id] = { table: "files", dataUrl: await fileToDataUrl(item.file) };
	}
	return assets;
};

const pushSnapshot = async () => {
	try {
		const storage = collectStorage();
		const assets = await collectAssets();
		await fetch(API_PATH, {
			method: "POST",
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify({ storage, assets }),
		});
	} catch {
		return;
	}
};

export const schedulePush = () => {
	if (__APP_BUILD__) return;
	if (pushTimer) clearTimeout(pushTimer);
	pushTimer = setTimeout(() => {
		pushTimer = undefined;
		void pushSnapshot();
	}, 300);
};

const dataUrlToFile = async (dataUrl: string, id: string) => {
	const response = await fetch(dataUrl);
	const blob = await response.blob();
	return new File([blob], id, { type: blob.type });
};

export const syncFromServer = async () => {
	try {
		const response = await fetch(API_PATH);
		if (!response.ok) return false;
		const remote = (await response.json()) as RemoteSnapshot;
		let changed = false;

		const storage =
			remote.storage && typeof remote.storage === "object" && !Array.isArray(remote.storage)
				? remote.storage
				: (remote as Record<string, string>);
		Object.entries(storage).forEach(([key, value]) => {
			if (typeof value === "string" && localStorage.getItem(key) !== value) {
				localStorage.setItem(key, value);
				changed = true;
			}
		});

		if (remote.assets && typeof remote.assets === "object") {
			for (const [id, asset] of Object.entries(remote.assets)) {
				if (!asset || typeof asset.dataUrl !== "string") continue;
				const table = asset.table === "files" ? "files" : "images";
				const existing = await hashAssetsDB[table].get(id);
				if (existing) continue;
				const file = await dataUrlToFile(asset.dataUrl, id);
				await hashAssetsDB[table].put({ id, file });
				changed = true;
			}
		}

		return changed;
	} catch {
		return false;
	}
};
