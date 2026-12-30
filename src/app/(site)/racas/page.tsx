import { getAlbinaApiFullAddress } from "@/utils/AlbinaApi";
import { Metadata } from "next";
import RacesPageContent from "./pageContent";
import { assembleMetadata } from "@/metadata/assembleMetadata";

export const metadata: Metadata = assembleMetadata({
	title: "Raças",
	icon: getAlbinaApiFullAddress("/data/races/icon"),
	ogImage: {
		url: getAlbinaApiFullAddress("/data/races/banner"),
	},
	route: "/racas",
});

export default async function RacesPageServerShell() {
	return <RacesPageContent />;
}
