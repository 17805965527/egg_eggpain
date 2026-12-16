import PlusCircleSVG from "@/assets/plus-circle.svg?react";
import SearchOutlinedSVG from "@/assets/search-outlined.svg?react";
import { canBeDetected } from "@/components/NodeDetected";
import { EBottomNavBars } from "@/stateV2/bottomNavbars";
import { EMetaDataType } from "@/stateV2/detectedNode";
import { unreadCountAtom, unreadCountEffect } from "@/stateV2/unreadCount";
import BottomNavbar, { useToggleNavbarActivated } from "@/wechatComponents/BottomNavbar";
import { useAtom, useAtomValue } from "jotai";
import { useTranslation } from "react-i18next";
import DialogueList from "./DialogueList";
import MultipleDeviceLogin from "./MultipleDeviceLogin";

const WechatIndex = () => {
	const { count } = useAtomValue(unreadCountAtom);
	const { t } = useTranslation();
	useToggleNavbarActivated(EBottomNavBars.WECHAT);
	useAtom(unreadCountEffect);

	return (
		<>
			<div className="grid h-[var(--wx-header-height)] grid-cols-3 items-center bg-[#EDEDED] px-3">
				<div className="flex items-center space-x-1 text-xs" />
				<canBeDetected.span
					className="flex items-center justify-center text-[17px] font-semibold text-[#181818]"
					metaData={{
						type: EMetaDataType.UnreadCount,
						treeItemDisplayName: (d) => `顶栏 ${d.count} 个未读消息`,
					}}
				>
					{count > 0
						? t("wechatPage.main.title", {
								totalUnreadCount: count,
							})
						: t("wechatPage.main.title2")}
				</canBeDetected.span>
				<div className="flex items-center justify-end">
					<PlusCircleSVG width={22} height={22} fill="#181818" className="cursor-pointer" />
				</div>
			</div>
			<div className="flex min-h-0 flex-1 flex-col overflow-y-auto bg-white">
				<div className="flex bg-[#EDEDED] px-2 pb-2">
					<div className="flex h-9 flex-1 items-center justify-center rounded-[6px] bg-white text-[14px] text-[#888888]">
						<SearchOutlinedSVG fill="#888888" width={15} height={15} />
						<span className="ml-2">{t("wechatPage.main.search")}</span>
					</div>
				</div>
				<MultipleDeviceLogin />
				<DialogueList />
			</div>
			<BottomNavbar />
		</>
	);
};

export default WechatIndex;
