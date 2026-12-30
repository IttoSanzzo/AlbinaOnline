import { Metadata } from "next";
import { assembleMetadata } from "@/metadata/assembleMetadata";
import { getAlbinaApiFullAddress } from "@/utils/AlbinaApi";
import PageContent from "./pageContent";
import { GenericPageContainer } from "@/components/(Design)";

export const metadata: Metadata = assembleMetadata({
	title: "Create",
	icon: getAlbinaApiFullAddress("/data/create/icon"),
	ogImage: {
		url: getAlbinaApiFullAddress("/data/create/banner"),
	},
	route: "/create",
});

export default function CreatePageServerShell() {
	return (
		<GenericPageContainer
			title="Create"
			icon={getAlbinaApiFullAddress("/data/create/icon")}
			banner={getAlbinaApiFullAddress("/data/create/banner")}>
			<PageContent />
		</GenericPageContainer>
	);
}
