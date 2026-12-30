import { Metadata } from "next";
import UsersPageContent from "./pageContent";
import { getAlbinaApiFullAddress } from "@/utils/AlbinaApi";
import { GenericPageContainer } from "@/components/(Design)";
import { assembleMetadata } from "@/metadata/assembleMetadata";

export const metadata: Metadata = assembleMetadata({
	title: "Usuários",
	icon: getAlbinaApiFullAddress("/data/users/icon"),
	ogImage: {
		url: getAlbinaApiFullAddress("/data/users/banner"),
	},
	route: "/users",
});

export default function CharsPageServerShell() {
	return (
		<GenericPageContainer
			title="Todos os Usuários"
			icon={getAlbinaApiFullAddress("/data/users/icon")}
			banner={getAlbinaApiFullAddress("/data/users/banner")}>
			<UsersPageContent />
		</GenericPageContainer>
	);
}
