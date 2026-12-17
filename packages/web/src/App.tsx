import { App as AntdApp, ConfigProvider } from "antd";
import { useTranslation } from "react-i18next";

import LeftPanel from "./components/LeftPanel";
import RightPanel from "./components/RightPanel";
import Screen from "./components/Screen";
import TopPopover from "./components/TopPopover";
import Tour from "./components/Tour";
import { ANTD_LANG_MAP } from "./i18n";

const App = () => {
	const { i18n } = useTranslation();

	return (
		<ConfigProvider locale={ANTD_LANG_MAP[i18n.language as keyof typeof ANTD_LANG_MAP]}>
			<div className={__APP_BUILD__ ? "h-screen" : "grid h-screen grid-cols-3 overflow-hidden max-lg:grid-cols-1"}>
				{!__APP_BUILD__ && (
					<AntdApp className="max-lg:hidden">
						<LeftPanel />
					</AntdApp>
				)}
				<div
					className={
						__APP_BUILD__
							? "flex h-screen flex-col"
							: "flex min-h-0 items-end justify-center overflow-auto border-orange-400 border-r border-l border-dashed max-lg:border-none"
					}
					id="center"
				>
					{__APP_BUILD__ ? (
						<Screen />
					) : (
						<div className="border">
							<TopPopover>
								<Screen />
							</TopPopover>
						</div>
					)}
				</div>
				{!__APP_BUILD__ && <RightPanel />}
			</div>
			{!__APP_BUILD__ && <Tour />}
		</ConfigProvider>
	);
};

export default App;
