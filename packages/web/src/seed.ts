import seedData from "./seed/app-data.json";

if (__APP_BUILD__) {
	const data = seedData as Record<string, string>;
	Object.entries(data).forEach(([key, value]) => {
		if (localStorage.getItem(key) === null) localStorage.setItem(key, value);
	});
}
