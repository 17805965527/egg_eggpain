import { Global, css } from "@emotion/react";
import { MOBILE_LIST } from "@/stateV2/device";
import { type CSSProperties, memo } from "react";
import { isDesktop, isMobileOnly } from "react-device-detect";
import { ErrorBoundary } from "react-error-boundary";
import { Outlet } from "react-router-dom";

import Fallback from "../Fallback";
import DetectedOverall from "../NodeDetected/DetectedFloating";
import StatusBar from "../StatusBar";
import useDeviceConfig from "../useDeviceConfig";

const Screen = () => {
	const { screenSize, device } = useDeviceConfig();
	const isAndroid = device === MOBILE_LIST.ANDROID_1800_2400;

	const style = {
		...(isMobileOnly
			? { width: "100vw", height: "100vh" }
			: { width: screenSize.width, height: screenSize.height }),
		"--wx-status-height": isAndroid ? "28px" : "44px",
		"--wx-header-height": isAndroid ? "48px" : "44px",
		"--wx-profile-top-padding": isAndroid ? "20px" : "32px",
	} as unknown as CSSProperties;

	return (
		<div style={style} className="relative flex flex-col overflow-hidden" id="screen">
			<Global
				styles={css`
          &::-webkit-scrollbar {
            display: none;
          }
        `}
			/>
			<DetectedOverall />
			{isDesktop && <StatusBar />}
			<ErrorBoundary FallbackComponent={Fallback}>
				<Outlet />
			</ErrorBoundary>
		</div>
	);
};

export default memo(Screen);
