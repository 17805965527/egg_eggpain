import "./preflight.css";
import "./index.css";
import "animate.css";

import "./i18n";
import { Provider } from "jotai";
import React from "react";
import ReactDOM from "react-dom/client";
import { RouterProvider, createBrowserRouter } from "react-router-dom";
import { initDBImagesCacheStore } from "./db";
import { routes } from "./router/index.tsx";
<<<<<<< HEAD
import { startLanSync } from "./stateV2/lanSync";
import { mainStore } from "./stateV2/store.ts";
import { initDayjs } from "./time.ts";

initDayjs();
initDBImagesCacheStore();
startLanSync();

if (import.meta.env.PROD && "serviceWorker" in navigator) {
	window.addEventListener("load", () => {
		navigator.serviceWorker.register("/sw.js").catch(() => {});
	});
}
=======
import { schedulePush, syncFromServer } from "./stateV2/sync.ts";
import { mainStore } from "./stateV2/store.ts";
import { initDayjs } from "./time.ts";

const start = async () => {
	initDayjs();
	initDBImagesCacheStore();
>>>>>>> 9f7789558c26ff7614aef1678420501433b51a56

	if (await syncFromServer()) {
		window.location.reload();
		return;
	}
	schedulePush();

	const router = createBrowserRouter(routes);

	ReactDOM.createRoot(document.getElementById("root")!).render(
		<React.StrictMode>
			<Provider store={mainStore}>
				<RouterProvider router={router} />
			</Provider>
		</React.StrictMode>,
	);
};

void start();

if ("serviceWorker" in navigator) {
	window.addEventListener("load", () => {
		navigator.serviceWorker.register("/sw.js").catch(() => undefined);
	});
}
