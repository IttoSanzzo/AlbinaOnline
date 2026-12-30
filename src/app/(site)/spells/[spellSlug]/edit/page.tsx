import { getAlbinaApiFullAddress } from "@/utils/AlbinaApi";
import { Metadata } from "next";
import { EditSpellPageContent } from "./pageContent";
import { assembleMetadata } from "@/metadata/assembleMetadata";
import { redirect } from "next/navigation";

export const metadata: Metadata = assembleMetadata({
	title: "Edit Spell",
	icon: getAlbinaApiFullAddress("/data/misc/edit/icon"),
	ogImage: {
		url: getAlbinaApiFullAddress("/data/spells/banner"),
	},
});

interface EditSpellPageServerShellProps {
	params: Promise<{ spellSlug: string }>;
}
export default async function EditSpellPageServerShell({
	params,
}: EditSpellPageServerShellProps) {
	const { spellSlug } = await params;
	const response = await fetch(getAlbinaApiFullAddress(`/spells/${spellSlug}`));
	if (!response.ok) return redirect("/spells");
	return <EditSpellPageContent spell={await response.json()} />;
}
