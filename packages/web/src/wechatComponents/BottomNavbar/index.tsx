import AddressBookFilledSVG from "@/assets/address-book-filled.svg?react";
import AddressBookOutlinedSVG from "@/assets/address-book-outlined.svg?react";
import DiscoverFilledSVG from "@/assets/discover-filled.svg?react";
import DiscoverOutlinedSVG from "@/assets/discover-outlined.svg?react";
import PeopleFilledSVG from "@/assets/people-filled.svg?react";
import PeopleOutlinedSVG from "@/assets/people-outlined.svg?react";
import WechatSVG from "@/assets/wechat.svg?react";
import Badge from "@/components/Badge";
import { canBeDetected } from "@/components/NodeDetected";
import TopOperations from "@/components/TopOperations";
import { EBottomNavBars, bottomNavbarsAtom } from "@/stateV2/bottomNavbars";
import { EMetaDataType } from "@/stateV2/detectedNode";
import { useAtomValue, useSetAtom } from "jotai";
import { mapValues } from "lodash-es";
import { useEffect } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";
import { twJoin } from "tailwind-merge";

const commonOperations = [
	{
		onClick: TopOperations.OperationSelectParent.selectParentNode,
		element: <TopOperations.OperationSelectParent />,
	},
];

export const useToggleNavbarActivated = (index: EBottomNavBars) => {
	const setBottomNavbars = useSetAtom(bottomNavbarsAtom);

	useEffect(() => {
		setBottomNavbars((prev) => mapValues(prev, (v, k) => ({ ...v, activated: k === index })));
	}, [index]);
};

const BottomNavbar = () => {
	const bottomNavbars = useAtomValue(bottomNavbarsAtom);
	const { WECHAT, ADDRESS_BOOK, DISCOVER, MY } = bottomNavbars;
	const navigate = useNavigate();
	const { t } = useTranslation();

	return (
		<canBeDetected.div
			className="grid h-[50px] shrink-0 grid-cols-4 border-black/[0.06] border-t bg-[#F7F7F7]"
			metaData={{ treeItemDisplayName: "底部导航栏" }}
		>
			<canBeDetected.div
				className="flex h-full cursor-pointer flex-col items-center justify-center space-y-0.5 py-1.5"
				metaData={{
					type: EMetaDataType.NavigationBar,
					index: EBottomNavBars.WECHAT,
					treeItemDisplayName: "微信",
					operations: commonOperations,
				}}
				onClick={() => {
					navigate("/");
				}}
			>
				<Badge
					text={WECHAT.badgeNumber}
					type={WECHAT.badgeType}
					className={WECHAT.badgeType === "dot" ? "top-0 right-0" : "-right-3"}
					hidden={WECHAT.badgeHide}
				>
					<WechatSVG
						className="h-[26px] w-[26px]"
						fill={WECHAT.activated ? "#07C160" : "white"}
						stroke={WECHAT.activated ? "unset" : "#999999"}
					/>
				</Badge>
				<span className={twJoin("text-[10px] text-[#999999]", WECHAT.activated && "!text-[#07C160]")}>
					{t("wechatPage.bottomNavbar.wechat")}
				</span>
			</canBeDetected.div>
			<canBeDetected.div
				className="flex h-full cursor-pointer flex-col items-center justify-center space-y-0.5 py-1.5"
				metaData={{
					type: EMetaDataType.NavigationBar,
					index: EBottomNavBars.ADDRESS_BOOK,
					treeItemDisplayName: "通讯录",
					operations: commonOperations,
				}}
				onClick={() => {
					navigate("/contacts");
				}}
			>
				<Badge
					text={ADDRESS_BOOK.badgeNumber}
					type={ADDRESS_BOOK.badgeType}
					className={ADDRESS_BOOK.badgeType === "dot" ? "-right-1 top-0" : "-right-3"}
					hidden={ADDRESS_BOOK.badgeHide}
				>
					{ADDRESS_BOOK.activated ? (
						<AddressBookFilledSVG fill="#07C160" className="h-[26px] w-[26px]" />
					) : (
						<AddressBookOutlinedSVG className="h-[26px] w-[26px]" fill="#999999" />
					)}
				</Badge>
				<span className={twJoin("text-[10px] text-[#999999]", ADDRESS_BOOK.activated && "!text-[#07C160]")}>
					{t("wechatPage.bottomNavbar.contacts")}
				</span>
			</canBeDetected.div>
			<canBeDetected.div
				className="flex h-full cursor-pointer flex-col items-center justify-center space-y-0.5 py-1.5"
				metaData={{
					type: EMetaDataType.NavigationBar,
					index: EBottomNavBars.DISCOVER,
					treeItemDisplayName: "发现",
					operations: commonOperations,
				}}
				onClick={() => {
					navigate("/discover");
				}}
			>
				<Badge
					text={DISCOVER.badgeNumber}
					type={DISCOVER.badgeType}
					className={DISCOVER.badgeType === "dot" ? "top-0 right-0" : "-right-3"}
					hidden={DISCOVER.badgeHide}
				>
					{DISCOVER.activated ? (
						<DiscoverFilledSVG fill="#07C160" className="h-[26px] w-[26px]" />
					) : (
						<DiscoverOutlinedSVG className="h-[26px] w-[26px]" fill="#999999" />
					)}
				</Badge>
				<span className={twJoin("text-[10px] text-[#999999]", DISCOVER.activated && "!text-[#07C160]")}>
					{t("wechatPage.bottomNavbar.discover")}
				</span>
			</canBeDetected.div>
			<canBeDetected.div
				className="flex h-full cursor-pointer flex-col items-center justify-center space-y-0.5 py-1.5"
				metaData={{
					type: EMetaDataType.NavigationBar,
					index: EBottomNavBars.MY,
					treeItemDisplayName: "我",
					operations: commonOperations,
				}}
				onClick={() => {
					navigate("/my");
				}}
			>
				<Badge
					text={MY.badgeNumber}
					type={MY.badgeType}
					className={MY.badgeType === "dot" ? "top-0 right-0" : "-right-3"}
					hidden={MY.badgeHide}
				>
					{MY.activated ? (
						<PeopleFilledSVG fill="#07C160" className="h-[26px] w-[26px]" />
					) : (
						<PeopleOutlinedSVG className="h-[26px] w-[26px]" fill="#999999" />
					)}
				</Badge>
				<span className={twJoin("text-[10px] text-[#999999]", MY.activated && "!text-[#07C160]")}>
					{t("wechatPage.bottomNavbar.me")}
				</span>
			</canBeDetected.div>
		</canBeDetected.div>
	);
};

export default BottomNavbar;
