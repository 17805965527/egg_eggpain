import { isAuthEnabled, verifyToken } from "@/auth/api";
import { useEffect, useState, type PropsWithChildren } from "react";
import { Navigate } from "react-router-dom";

const RequireAuth = ({ children }: PropsWithChildren) => {
	const [state, setState] = useState<"loading" | "ok" | "fail">(
		isAuthEnabled() ? "loading" : "ok",
	);

	useEffect(() => {
		if (!isAuthEnabled()) return;
		let mounted = true;
		verifyToken().then((valid) => {
			if (mounted) setState(valid ? "ok" : "fail");
		});
		return () => {
			mounted = false;
		};
	}, []);

	if (state === "loading") {
		return (
			<div className="flex min-h-screen items-center justify-center bg-[#EDEDED] text-[14px] text-[#888888]">
				正在验证账号...
			</div>
		);
	}
	if (state === "fail") return <Navigate to="/login" replace />;
	return <>{children}</>;
};

export default RequireAuth;
