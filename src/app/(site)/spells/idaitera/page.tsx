import { getAlbinaApiFullAddress } from "@/utils/AlbinaApi";
import { Metadata } from "next";
import IdaiteraPageContent from "./pageContent";
import { assembleMetadata } from "@/metadata/assembleMetadata";

export const metadata: Metadata = assembleMetadata({
	title: "Idaitera",
	icon: getAlbinaApiFullAddress("/data/spells/idaitera/icon"),
	ogImage: {
		url: getAlbinaApiFullAddress("/data/spells/idaitera/banner"),
	},
	route: "/spells/idaitera",
});

export default async function IdaiteraPageServerShell() {
	return <IdaiteraPageContent />;
}
