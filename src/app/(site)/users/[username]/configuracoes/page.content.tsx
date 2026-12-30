"use client";

import { GenericPageContainer } from "@/components/(Design)";
import {
	AnchorProps,
	Breadcrumb,
	SetAnchorNavigation,
	SetBreadcrumbs,
	useCurrentUser,
} from "@/libs/stp@hooks";
import { getAlbinaApiFullAddress } from "@/utils/AlbinaApi";
import { Security } from "./subComponents/Security";
import { redirect } from "next/navigation";
import { Connections } from "./subComponents/Connections";
import { UIBasics } from "@/components/(UIBasics)";
import { DDDice } from "./subComponents/DDDice";

const anchorNavigationData: AnchorProps[] = [
	{ name: "Conexões" },
	{ name: "Contas Externas", indentation: 1 },
	{ name: "Outras Conexões", indentation: 1 },
	{ name: "Outras" },
	{ name: "Segurança" },
];

interface UserConfigurationUserPageContentProps {
	username: string;
}
export default function UserConfigurationUserPageContent({
	username,
}: UserConfigurationUserPageContentProps) {
	const currentUser = useCurrentUser();

	if (currentUser.loading || currentUser.user === null) return null;
	const { user } = currentUser;
	if (user.username != username) redirect(`/users/${username}`);

	const breadcrumbs: Breadcrumb[] = [
		{
			href: "/users",
			name: "Users",
			icon: getAlbinaApiFullAddress("/data/users/icon"),
		},
		{
			href: `/users/${username}`,
			name: user.nickname,
			icon: user.iconUrl,
		},
		{
			href: "#",
			name: "Configurações",
			icon: getAlbinaApiFullAddress("/default/configuration/icon"),
		},
	];

	return (
		<GenericPageContainer
			title={"Configurações"}
			banner={getAlbinaApiFullAddress("/default/configuration/icon")}
			icon={getAlbinaApiFullAddress("/default/configuration/banner")}
			subTitle={<UIBasics.Text textColor="gray">{user.nickname}</UIBasics.Text>}
			subTitle2={<UIBasics.Text textColor="darkGray">{user.id}</UIBasics.Text>}>
			<SetBreadcrumbs breadcrumbs={breadcrumbs} />
			<SetAnchorNavigation anchors={anchorNavigationData} />
			<Connections />
			<DDDice />
			<Security />
		</GenericPageContainer>
	);
}
