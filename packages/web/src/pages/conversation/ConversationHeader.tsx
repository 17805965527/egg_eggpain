import BackFilledSVG from "@/assets/back-filled.svg?react";
import MoreFilledSVG from "@/assets/more-filled.svg?react";
import { canBeDetected } from "@/components/NodeDetected";
import useModeNavigate from "@/components/useModeNavigate";
import { EMetaDataType } from "@/stateV2/detectedNode";
import { profileAtom } from "@/stateV2/profile";
import { unreadCountAtom } from "@/stateV2/unreadCount";
import { useAtomValue } from "jotai";
import { useParams } from "react-router-dom";

const ConversationHeader = () => {
	const { id } = useParams<{ id: string }>();
	const friendProfile = useAtomValue(profileAtom(id ?? ""));
	const unreadCount = useAtomValue(unreadCountAtom);
	const navigate = useModeNavigate();

	return (
		<div className="grid h-[var(--wx-header-height)] grid-cols-3 items-center border-black/[0.06] border-b bg-[#EDEDED] px-3">
			<div className="flex items-center">
				<BackFilledSVG
					fill="#181818"
					className="h-[22px] w-[22px] cursor-pointer"
					onClick={() => {
						navigate("/");
					}}
				/>
				{unreadCount.count > 0 && (
					<canBeDetected.div
						className="ml-1 rounded-full bg-black/10 px-1.5 py-px text-[11px] leading-4 text-[#181818]"
						metaData={{
							type: EMetaDataType.UnreadCount,
							treeItemDisplayName: "未读消息数",
						}}
					>
						{unreadCount.count}
					</canBeDetected.div>
				)}
			</div>
			<div className="flex items-center justify-center text-[17px] font-semibold text-[#181818]">
				{friendProfile?.remark ?? friendProfile?.nickname}
			</div>
			<div className="flex items-center justify-end">
				<MoreFilledSVG fill="#181818" className="h-[22px] w-[22px]" />
			</div>
		</div>
	);
};

export default ConversationHeader;
