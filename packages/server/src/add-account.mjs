import crypto from "node:crypto";
import { DURATION_MONTHS, addMonths, hashPassword, readAccounts, writeAccounts } from "./lib.mjs";

const [username, duration, providedPassword] = process.argv.slice(2);

if (!username || !DURATION_MONTHS[duration]) {
	console.error("用法: pnpm account:add <用户名> <1m|3m|6m|1y> [密码]");
	process.exit(1);
}

const password = providedPassword || crypto.randomBytes(6).toString("base64url");
const accounts = readAccounts();
accounts.users = accounts.users.filter((user) => user.username !== username);
accounts.users.push({
	username,
	passwordHash: hashPassword(password),
	duration,
	status: "active",
	createdAt: Date.now(),
	activatedAt: null,
	expiresAt: null,
});
writeAccounts(accounts);

console.log(`账号已创建: ${username}`);
console.log(`期限: ${duration}（首次登录开始计算，到期 ${new Date(addMonths(Date.now(), DURATION_MONTHS[duration])).toISOString()}）`);
console.log(`密码: ${password}`);
