import type { CapacitorConfig } from "@capacitor/cli";

const config: CapacitorConfig = {
	appId: "com.wechatonline.demo",
	appName: "微信演示",
	webDir: "dist",
	loggingBehavior: "error",
	server: {
		androidScheme: "https",
	},
};

export default config;
