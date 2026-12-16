import SearchOutlinedSVG from "@/assets/search-outlined.svg?react";
import { canBeDetected } from "@/components/NodeDetected";
import { useMemoScrollPos } from "@/components/useMemoScrollPos";
import { EMetaDataType } from "@/stateV2/detectedNode";
import { allProfilesAnchorDataAtom } from "@/stateV2/profile";
import { t } from "i18next";
import { useAtomValue } from "jotai";
import { memo, useState } from "react";
import ContactsList from "./ContactsList";
import RightAnchor from "./RightAnchor";
import TopMenus from "./TopMenus";
import Total from "./Total";
import { getStuckInfo } from "./utils";

const DATA_WHEEL_ID = "contactsLayout";

const MainSection = () => {
	const { scrollRef } = useMemoScrollPos(DATA_WHEEL_ID);
	const anchorData = useAtomValue(allProfilesAnchorDataAtom);
	const [stuckInfo, setStuckInfo] = useState<Map<string, boolean>>(() => getStuckInfo(anchorData));

	return (
		<>
			<canBeDetected.div
				className="flex min-h-0 flex-1 flex-col overflow-y-auto bg-white"
				id="contacts-container"
				innerRef={scrollRef}
				data-wheel-id={DATA_WHEEL_ID}
				metaData={{
					type: EMetaDataType.ContactsContainer,
					treeItemDisplayName: (data) => `通讯录（${data.length - 1}位好友）`,
				}}
			>
				<div className="flex bg-[#EDEDED] px-2 pb-2">
					<div className="flex h-9 flex-1 items-center justify-center rounded-[6px] bg-white text-[14px] text-[#888888]">
						<SearchOutlinedSVG fill="#888888" width={15} height={15} />
						<span className="ml-2">{t("wechatPage.main.search")}</span>
					</div>
				</div>
				<TopMenus />
				<ContactsList anchorData={anchorData} stuckInfo={stuckInfo} setStuckInfo={setStuckInfo} />
				<Total />
			</canBeDetected.div>

			<RightAnchor
				data={anchorData}
				stuckInfo={stuckInfo}
				handleQuickJump={(key) => {
					const el = document.getElementById(key);
					if (el) {
						el.scrollIntoView();
					}
				}}
			/>
		</>
	);
};

export default memo(MainSection);
