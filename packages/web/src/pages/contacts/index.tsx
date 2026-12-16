import AddFriendSVG from "@/assets/add-friend-outlined.svg?react";
import { EBottomNavBars } from "@/stateV2/bottomNavbars";
import { activatedNodeAtom } from "@/stateV2/detectedNode";
import { modeAtom } from "@/stateV2/mode";
import BottomNavbar, { useToggleNavbarActivated } from "@/wechatComponents/BottomNavbar";
import Loading from "@/wechatComponents/Loading";
import { useSetAtom } from "jotai";
import { Suspense } from "react";
import { useTranslation } from "react-i18next";
import MainSection from "./MainSection";

const Contacts = () => {
	useToggleNavbarActivated(EBottomNavBars.ADDRESS_BOOK);
	const { t } = useTranslation();
	const setMode = useSetAtom(modeAtom);
	const setActivatedNode = useSetAtom(activatedNodeAtom);

	return (
		<>
			<div className="grid h-[var(--wx-header-height)] grid-cols-3 items-center justify-center bg-[#EDEDED] px-3">
				<div />
				<div className="flex items-center justify-center text-[17px] font-semibold text-[#181818]">
					{t("wechatPage.contacts.title")}
				</div>
				<div
					className="flex items-center justify-end"
					onClick={() => {
						setMode("edit");
						setActivatedNode("contacts-container");
					}}
				>
					<AddFriendSVG height={20} width={20} fill="black" className="cursor-pointer" />
				</div>
			</div>
			<  Suspense
				fallback={
					<div className="flex flex-1 items-center justify-center">
						<Loading className="h-8 w-8 text-wechatBrand-2" />
					</div>
				}
			>
				<MainSection />
			</Suspense>
			<BottomNavbar />
		</>
	);
};

export default Contacts;
