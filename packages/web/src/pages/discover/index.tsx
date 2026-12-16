import FloatWindowOnOutlinedSVG from "@/assets/float-window-on-outlined.svg?react";
import GamesSVG from "@/assets/games.svg?react";
import MiniProgramOutlinedSVG from "@/assets/mini-program-2-outlined.svg?react";
import MomentSVG from "@/assets/moment.svg?react";
import NewsOutlinedSVG from "@/assets/news-outlined.svg?react";
import ScanOutlinedSVG from "@/assets/scan-outlined.svg?react";
import SearchLogoOutlinedSVG from "@/assets/search-logo-outlined.svg?react";
import ShoppingBagOutlinedSVG from "@/assets/shopping-bag-outlined.svg?react";
import useModeNavigate from "@/components/useModeNavigate";
import { EBottomNavBars } from "@/stateV2/bottomNavbars";
import BottomNavbar, { useToggleNavbarActivated } from "@/wechatComponents/BottomNavbar";
import List from "@/wechatComponents/List";
import { useTranslation } from "react-i18next";
import FjSVG from "./assets/fj.svg?react";
import SphSVG from "./assets/sph.svg?react";

const Discover = () => {
	const navigate = useModeNavigate();
	const { t } = useTranslation();
	useToggleNavbarActivated(EBottomNavBars.DISCOVER);

	return (
		<>
			<div className="flex h-[var(--wx-header-height)] items-center justify-center bg-[#EDEDED] text-[17px] font-semibold text-[#181818]">
				{t("wechatPage.discover.title")}
			</div>
			<div className="flex min-h-0 flex-1 flex-col overflow-y-auto bg-[#EDEDED]">
				<List>
					<List.Item withJump icon={<MomentSVG />} onClick={() => navigate("/moments")}>
						{t("wechatPage.discover.moments")}
					</List.Item>
				</List>
				<List className="mt-1.5">
					<List.Item withJump icon={<SphSVG fill="#FA9D3B" className="origin-center scale-80" />}>
						{t("wechatPage.discover.channels")}
					</List.Item>
					<List.Item withJump icon={<FloatWindowOnOutlinedSVG fill="#EA6D6D" />}>
						{t("wechatPage.discover.live")}
					</List.Item>
				</List>
				<List className="mt-1.5">
					<List.Item
						withJump
						icon={<ScanOutlinedSVG fill="#2EA0F8" className="origin-center scale-90" />}
					>
						{t("wechatPage.discover.scan")}
					</List.Item>
				</List>
				<List className="mt-1.5">
					<List.Item withJump icon={<NewsOutlinedSVG fill="#FA9D3B" />}>
						{t("wechatPage.discover.topStories")}
					</List.Item>
					<List.Item
						withJump
						icon={<SearchLogoOutlinedSVG fill="#FA5151" className="origin-center scale-95" />}
					>
						{t("wechatPage.discover.search")}
					</List.Item>
				</List>
				<List className="mt-1.5">
					<List.Item withJump icon={<FjSVG fill="#4383D3" className="ml-[2px] h-6 w-5" />}>
						{t("wechatPage.discover.nearby")}
					</List.Item>
					<List.Item withJump icon={<ShoppingBagOutlinedSVG fill="#FA9D3B" />}>
						{t("wechatPage.discover.shopping")}
					</List.Item>
				</List>
				<List className="mt-1.5">
					<List.Item withJump icon={<GamesSVG />}>
						{t("wechatPage.discover.games")}
					</List.Item>
				</List>
				<List className="mt-1.5">
					<List.Item withJump icon={<MiniProgramOutlinedSVG fill="#6B66C3" />}>
						{t("wechatPage.discover.mp")}
					</List.Item>
				</List>
			</div>
			<BottomNavbar />
		</>
	);
};

export default Discover;
