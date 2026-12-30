import { getAlbinaApiFullAddress } from "@/utils/AlbinaApi";
import { Metadata } from "next";
import SajakPageContent from "./pageContent";
import { assembleMetadata } from "@/metadata/assembleMetadata";

export const metadata: Metadata = assembleMetadata({
	title: "Sajak",
	icon: getAlbinaApiFullAddress("/data/spells/sajak/icon"),
	ogImage: {
		url: getAlbinaApiFullAddress("/data/spells/sajak/banner"),
	},
	route: "/spells/sajak",
});

export default async function SajakPageServerShell() {
	return <SajakPageContent />;
}
