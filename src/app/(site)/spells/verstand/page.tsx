import { getAlbinaApiFullAddress } from "@/utils/AlbinaApi";
import { Metadata } from "next";
import VerstandPageContent from "./pageContent";
import { assembleMetadata } from "@/metadata/assembleMetadata";

export const metadata: Metadata = assembleMetadata({
	title: "Verstand",
	icon: getAlbinaApiFullAddress("/data/spells/verstand/icon"),
	ogImage: {
		url: getAlbinaApiFullAddress("/data/spells/verstand/banner"),
	},
	route: "/spells/verstand",
});

export default async function VerstandPageServerShell() {
	return <VerstandPageContent />;
}
