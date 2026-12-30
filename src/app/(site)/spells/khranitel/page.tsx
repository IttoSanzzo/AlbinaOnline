import { getAlbinaApiFullAddress } from "@/utils/AlbinaApi";
import { Metadata } from "next";
import KhranitelPageContent from "./pageContent";
import { assembleMetadata } from "@/metadata/assembleMetadata";

export const metadata: Metadata = assembleMetadata({
	title: "Khranitel",
	icon: getAlbinaApiFullAddress("/data/spells/khranitel/icon"),
	ogImage: {
		url: getAlbinaApiFullAddress("/data/spells/khranitel/banner"),
	},
	route: "/spells/khranitel",
});

export default async function KhranitelPageServerShell() {
	return <KhranitelPageContent />;
}
