import { getAlbinaApiFullAddress } from "@/utils/AlbinaApi";
import { Metadata } from "next";
import { GenericPageContainer } from "@/components/(Design)";
import { SetAnchorNavigation } from "@/libs/stp@hooks";
import { assembleMetadata } from "@/metadata/assembleMetadata";
import { PageView } from "./page.view";
import { GridMapsModal } from "./page.components/GridMapsModal";

export const metadata: Metadata = assembleMetadata({
	title: "Atlas",
	icon: getAlbinaApiFullAddress("/data/atlas/icon"),
	ogImage: {
		url: getAlbinaApiFullAddress("/data/atlas/banner"),
	},
	route: "/atlas",
});

// const anchorNavigationData = [{ name: "" }]; // TODO

export default async function ItemsPageServerShell() {
	return (
		<GenericPageContainer
			title="Todas as Localizações"
			icon={getAlbinaApiFullAddress("/data/atlas/icon")}
			banner={getAlbinaApiFullAddress("/data/atlas/banner")}>
			<SetAnchorNavigation anchors={[]} />
			<PageView />
			<GridMapsModal isInVtt={false} />
		</GenericPageContainer>
	);
}
