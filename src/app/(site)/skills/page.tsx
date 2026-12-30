import { getAlbinaApiFullAddress } from "@/utils/AlbinaApi";
import { Metadata } from "next";
import SkillsPageContent from "./pageContent";
import { assembleMetadata } from "@/metadata/assembleMetadata";

export const metadata: Metadata = assembleMetadata({
	title: "Skills",
	icon: getAlbinaApiFullAddress("/data/skills/icon"),
	ogImage: {
		url: getAlbinaApiFullAddress("/data/skills/banner"),
	},
	route: "/skills",
});

export default async function SkillsPageServerShell() {
	return <SkillsPageContent />;
}
