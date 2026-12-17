import "./preflight.css";
import "./index.css";
import "animate.css";

import "./seed";
import "./i18n";
import { Provider } from "jotai";
import React from "react";
import ReactDOM from "react-dom/client";
import { RouterProvider, createBrowserRouter, createHashRouter } from "react-router-dom";
import { initDBImagesCacheStore } from "./db";
import { routes } from "./router/index.tsx";
import { schedulePush, syncFromServer } from "./stateV2/sync.ts";
import { mainStore } from "./stateV2/store.ts";
import { initDayjs } from "./time.ts";

const start = async () => {
	initDayjs();
	initDBImagesCacheStore();

	if (!__APP_BUILD__) {
		if (await syncFromServer()) {
			window.location.reload();
			return;
		}
		schedulePush();
	}

	const router = __APP_BUILD__ ? createHashRouter(routes) : createBrowserRouter(routes);

	ReactDOM.createRoot(document.getElementById("root")!).render(
		<React.StrictMode>
			<Provider store={mainStore}>
				<RouterProvider router={router} />
			</Provider>
		</React.StrictMode>,
	);
};

void start();

if (!__APP_BUILD__ && "serviceWorker" in navigator) {
	window.addEventListener("load", () => {
		navigator.serviceWorker.register("/sw.js").catch(() => undefined);
	});
}
