import { getAlbinaApiFullAddress } from "@/utils/AlbinaApi";
import { Metadata } from "next";
import TraitsPageContent from "./pageContent";
import { assembleMetadata } from "@/metadata/assembleMetadata";

export const metadata: Metadata = assembleMetadata({
	title: "Traços",
	icon: getAlbinaApiFullAddress("/data/traits/icon"),
	ogImage: {
		url: getAlbinaApiFullAddress("/data/traits/banner"),
	},
	route: "/tracos",
});

export default async function TraitsPageServerShell() {
	return <TraitsPageContent />;
}
