import { Metadata } from "next";
import CharsPageContent from "./pageContent";
import { getAlbinaApiFullAddress } from "@/utils/AlbinaApi";
import { GenericPageContainer } from "@/components/(Design)";
import { SetNavBarModules } from "@/libs/stp@hooks";
import { routeInfra } from "./(routeInfra)";
import { assembleMetadata } from "@/metadata/assembleMetadata";

export const metadata: Metadata = assembleMetadata({
	title: "Chars",
	icon: getAlbinaApiFullAddress("/data/chars/icon"),
	ogImage: {
		url: getAlbinaApiFullAddress("/data/chars/banner"),
	},
	route: "/chars",
});

export default async function CharsPageServerShell() {
	return (
		<GenericPageContainer
			title="Todos os Chars"
			icon={getAlbinaApiFullAddress("/data/chars/icon")}
			banner={getAlbinaApiFullAddress("/data/chars/banner")}>
			<SetNavBarModules contextMenuButton={routeInfra.PageContextMenu} />

			<CharsPageContent />
		</GenericPageContainer>
	);
}
