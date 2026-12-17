import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url));
const dataFile = path.join(root, ".data/app-data.json");
const sourceAssetsDir = path.join(root, "src/assets");
const assetsDir = path.join(root, "public/assets");
const uploadedDir = path.join(assetsDir, "uploaded");
const seedFile = path.join(root, "src/seed/app-data.json");

if (!fs.existsSync(dataFile)) {
	throw new Error("缺少 .data/app-data.json，请先在浏览器中编辑一次数据");
}

fs.mkdirSync(uploadedDir, { recursive: true });

for (const name of ["caterpillar-avatar.jpg", "mei-avatar.jpg", "outsourcing.jpg", "female.png", "male.png"]) {
	fs.copyFileSync(path.join(sourceAssetsDir, name), path.join(assetsDir, name));
}

const snapshot = JSON.parse(fs.readFileSync(dataFile, "utf8"));
const storage = { ...(snapshot.storage ?? {}) };
const assets = snapshot.assets ?? {};

const extByMime = {
	"image/jpeg": "jpg",
	"image/png": "png",
	"image/gif": "gif",
	"image/webp": "webp",
};

Object.entries(assets).forEach(([id, asset]) => {
	if (!asset || typeof asset.dataUrl !== "string") return;
	const match = /^data:([^;]+);base64,(.*)$/s.exec(asset.dataUrl);
	if (!match) return;
	const ext = extByMime[match[1]] ?? "bin";
	const fileName = `${id}.${ext}`;
	fs.writeFileSync(path.join(uploadedDir, fileName), Buffer.from(match[2], "base64"));
});

const rewrite = (value) => {
	if (typeof value !== "string") return value;
	value = value.replaceAll("/src/assets/caterpillar-avatar.jpg", "./assets/caterpillar-avatar.jpg");
	value = value.replaceAll("/src/assets/mei-avatar.jpg", "./assets/mei-avatar.jpg");
	value = value.replace(/https:\/\/cdn-fakeworld\.azureedge\.net\/[^"\\,}\]\s]+/g, "./assets/outsourcing.jpg");
	value = value.replace(/https:\/\/avatars\.githubusercontent\.com\/[^"\\,}\]\s]+/g, "./assets/caterpillar-avatar.jpg");
	value = value.replace(/https:\/\/loremflickr\.com\/[^"\\,}\]\s]+/g, "./assets/outsourcing.jpg");
	Object.keys(assets).forEach((hash) => {
		const ext = assets[hash]?.dataUrl?.match(/^data:image\/([^;]+)/)?.[1] ?? "bin";
		value = value.replaceAll(hash, `./assets/uploaded/${hash}.${ext}`);
	});
	return value;
};

const seeded = Object.fromEntries(
	Object.entries(storage)
		.filter(([key]) => key !== "i18nextLng")
		.map(([key, value]) => [key, rewrite(value)]),
);

fs.mkdirSync(path.dirname(seedFile), { recursive: true });
fs.writeFileSync(seedFile, JSON.stringify(seeded, null, 2), "utf8");
console.log(`已更新 ${seedFile}（${Object.keys(seeded).length} 个 key，${Object.keys(assets).length} 个上传资源）`);
