import { atom } from "jotai";
import { mainStore } from "./store";

export type TStateMode = "edit" | "preview";

const baseModeAtom = atom<TStateMode>("preview");

export const modeAtom = atom<TStateMode, [TStateMode], void>(
	(get) => get(baseModeAtom),
	(_get, set, value: TStateMode) => {
		if (__APP_BUILD__ && value === "edit") return;
		set(baseModeAtom, value);
	},
);

export const getModeValueSnapshot = () => mainStore.get(modeAtom);
