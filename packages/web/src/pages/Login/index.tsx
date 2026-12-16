import { isAuthEnabled, login, setToken } from "@/auth/api";
import { useEffect, useState, type FormEvent } from "react";
import { Navigate, useNavigate } from "react-router-dom";

const ERROR_TEXT: Record<string, string> = {
	INVALID_CREDENTIALS: "账号或密码不正确",
	DISABLED: "该账号已停用",
	EXPIRED: "该账号已过期，请联系管理员",
	LOGIN_FAILED: "登录失败，请稍后重试",
};

const Login = () => {
	const navigate = useNavigate();
	const [username, setUsername] = useState("");
	const [password, setPassword] = useState("");
	const [error, setError] = useState("");
	const [loading, setLoading] = useState(false);

	useEffect(() => {
		if (!isAuthEnabled()) navigate("/", { replace: true });
	}, [navigate]);

	if (!isAuthEnabled()) return <Navigate to="/" replace />;

	const handleSubmit = async (event: FormEvent) => {
		event.preventDefault();
		setError("");
		setLoading(true);
		try {
			const result = await login(username.trim(), password);
			setToken(result.token);
			navigate("/", { replace: true });
		} catch (err) {
			setError(ERROR_TEXT[(err as Error).message] ?? "登录失败，请稍后重试");
		} finally {
			setLoading(false);
		}
	};

	const inputClassName =
		"h-11 w-full rounded-[6px] border border-black/10 bg-[#F7F7F7] px-3 text-[17px] text-[#181818] outline-none focus:border-wechatBrand-3";

	return (
		<div className="flex min-h-screen items-center justify-center bg-[#EDEDED] px-6">
			<form
				className="w-full max-w-sm rounded-[12px] bg-white p-6"
				onSubmit={handleSubmit}
			>
				<div className="mb-8 text-center">
					<div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-[10px] bg-wechatBrand-3 text-[22px] font-semibold text-white">
						微
					</div>
					<h1 className="text-[20px] font-semibold text-[#181818]">账号登录</h1>
					<p className="mt-2 text-[13px] text-[#888888]">请输入管理员提供的账号和密码</p>
				</div>
				<label className="mb-4 block">
					<span className="mb-1 block text-[13px] text-[#888888]">账号</span>
					<input
						value={username}
						onChange={(event) => setUsername(event.target.value)}
						className={inputClassName}
						autoComplete="username"
						placeholder="请输入账号"
					/>
				</label>
				<label className="mb-6 block">
					<span className="mb-1 block text-[13px] text-[#888888]">密码</span>
					<input
						type="password"
						value={password}
						onChange={(event) => setPassword(event.target.value)}
						className={inputClassName}
						autoComplete="current-password"
						placeholder="请输入密码"
					/>
				</label>
				{error && <p className="mb-4 text-center text-[13px] text-wechatRed-3">{error}</p>}
				<button
					type="submit"
					disabled={loading}
					className="h-11 w-full rounded-[6px] bg-wechatBrand-3 text-[17px] font-semibold text-white disabled:opacity-60"
				>
					{loading ? "登录中..." : "登录"}
				</button>
			</form>
		</div>
	);
};

export default Login;
