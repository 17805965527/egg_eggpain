const TOKEN_KEY = "wx-auth-token";
const API_BASE = String(import.meta.env.VITE_API_BASE_URL || "").replace(/\/$/, "");

type ApiResult = {
	ok?: boolean;
	token?: string;
	expiresAt?: number;
	code?: string;
};

export const isAuthEnabled = () => import.meta.env.VITE_AUTH_ENABLED === "true";

export const getToken = () => localStorage.getItem(TOKEN_KEY);

export const setToken = (token: string) => localStorage.setItem(TOKEN_KEY, token);

export const clearToken = () => localStorage.removeItem(TOKEN_KEY);

const request = async (path: string, init?: RequestInit): Promise<ApiResult> => {
	const response = await fetch(`${API_BASE}${path}`, init);
	return (await response.json()) as ApiResult;
};

export const login = async (username: string, password: string) => {
	const result = await request("/api/auth/login", {
		method: "POST",
		headers: { "Content-Type": "application/json" },
		body: JSON.stringify({ username, password }),
	});
	if (!result.ok || !result.token) throw new Error(result.code || "LOGIN_FAILED");
	return { token: result.token, expiresAt: result.expiresAt ?? 0 };
};

export const verifyToken = async () => {
	const token = getToken();
	if (!token) return false;
	try {
		const result = await request("/api/auth/verify", {
			method: "POST",
			headers: { Authorization: `Bearer ${token}` },
		});
		if (!result.ok) {
			clearToken();
			return false;
		}
		return true;
	} catch {
		return false;
	}
};
