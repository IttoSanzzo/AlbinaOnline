import { GenericPageContainer } from "@/components/(Design)";
import { SpellData } from "@/libs/stp@types";
import { getCacheMode } from "@/utils/Cache";
import SpellTypeDisplay from "../subComponents/SpellTypeDisplay";
import { AnchorProps, SetAnchorNavigation } from "@/libs/stp@hooks";
import { getAlbinaApiFullAddress } from "@/utils/AlbinaApi";
import { processMinedSpells } from "../page";

const anchorNavigationData: AnchorProps[] = [
	{ name: "Nível 0", id: "Nível 0" },
	{ name: "Nível 1", id: "Nível 1" },
	{ name: "Nível 2", id: "Nível 2" },
	{ name: "Nível 3", id: "Nível 3" },
	{ name: "Nível 4", id: "Nível 4" },
	{ name: "Nível 5", id: "Nível 5" },
	{ name: "Nível 6", id: "Nível 6" },
	{ name: "Nível 7", id: "Nível 7" },
	{ name: "Nível 8", id: "Nível 8" },
	{ name: "Nível 9", id: "Nível 9" },
	{ name: "Nível 10", id: "Nível 10" },
	{ name: "Nível 11", id: "Nível 11" },
	{ name: "Nível 12", id: "Nível 12" },
];

export default async function AufbringenPageContent() {
	const response = await fetch(getAlbinaApiFullAddress("/spells"), {
		cache: getCacheMode(),
		next: { tags: [`/spells`] },
	});
	const allRawSpells: SpellData[] = await response.json();

	const allSpells: SpellData[] = allRawSpells.sort((a, b) =>
		a.name.localeCompare(b.name),
	);

	processMinedSpells(allSpells);

	return (
		<GenericPageContainer
			title="Domínio Aufbringen"
			icon={getAlbinaApiFullAddress("/data/spells/aufbringen/icon")}
			banner={getAlbinaApiFullAddress("/data/spells/aufbringen/banner")}>
			<SetAnchorNavigation anchors={anchorNavigationData} />

			<SpellTypeDisplay
				allSpells={allSpells}
				domain="Aufbringen"
			/>
		</GenericPageContainer>
	);
}
