import { Metadata } from "next";
import { assembleMetadata } from "@/metadata/assembleMetadata";
import { getAlbinaApiFullAddress } from "@/utils/AlbinaApi";
import PageView from "./page.view";
import { Campaign } from "@/libs/stp@types";
import { redirect } from "next/navigation";
import { SetBreadcrumbs } from "@/libs/stp@hooks";

export async function generateMetadata({
	params,
}: CampaignEditPageProps): Promise<Metadata> {
	const { campaignSlug } = await params;

	return assembleMetadata({
		title: "Ajustes",
		description: `Página de ajustas da campanha`,
		icon: getAlbinaApiFullAddress("/default/configuration/icon"),
		ogImage: {
			url: getAlbinaApiFullAddress("/default/configuration/banner"),
		},
		route: `/campanhas/${campaignSlug}/ajustes`,
	});
}

interface CampaignEditPageProps {
	params: Promise<{ campaignSlug: string }>;
}
export default async function CampaignEditPage({
	params,
}: CampaignEditPageProps) {
	const { campaignSlug } = await params;

	const response = await fetch(
		getAlbinaApiFullAddress(`/campaigns/${campaignSlug}`),
	);
	if (!response.ok) return redirect(`/campanhas/${campaignSlug}`);
	const data: Campaign = await response.json();

	return (
		<>
			<SetBreadcrumbs
				breadcrumbs={[
					{
						href: "/campanhas",
						name: "Campanhas",
						icon: getAlbinaApiFullAddress(`/data/campaigns/icon`),
					},
					{
						href: `/campanhas/${data.slug}`,
						name: data.name,
						icon: getAlbinaApiFullAddress(`/data/campaigns/${data.slug}/icon`),
					},
					{
						href: `/campanhas/${data.slug}/ajustes`,
						name: "Ajustes",
						icon: getAlbinaApiFullAddress(`/default/configuration/icon`),
					},
				]}
			/>
			<PageView campaign={data} />
		</>
	);
}
