import { getAlbinaApiFullAddress } from "@/utils/AlbinaApi";
import { Metadata } from "next";
import ImpetumPageContent from "./pageContent";
import { assembleMetadata } from "@/metadata/assembleMetadata";

export const metadata: Metadata = assembleMetadata({
	title: "Impetum",
	icon: getAlbinaApiFullAddress("/data/spells/impetum/icon"),
	ogImage: {
		url: getAlbinaApiFullAddress("/data/spells/impetum/banner"),
	},
	route: "/spells/impetum",
});

export default async function ImpetumPageServerShell() {
	return <ImpetumPageContent />;
}
