import { getAlbinaApiFullAddress } from "@/utils/AlbinaApi";
import { Metadata } from "next";
import AufbringenPageContent from "./pageContent";
import { assembleMetadata } from "@/metadata/assembleMetadata";

export const metadata: Metadata = assembleMetadata({
	title: "Aufbringen",
	icon: getAlbinaApiFullAddress("/data/spells/aufbringen/icon"),
	ogImage: {
		url: getAlbinaApiFullAddress("/data/spells/aufbringen/banner"),
	},
	route: "/spells/aufbringen",
});

export default async function AufbringenPageServerShell() {
	return <AufbringenPageContent />;
}
