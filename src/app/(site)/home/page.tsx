import { Metadata } from "next";
import { assembleMetadata } from "@/metadata/assembleMetadata";
import { GenericPageContainer, StyledLinkCard } from "@/components/(Design)";
import { getAlbinaApiFullAddress } from "@/utils/AlbinaApi";
import { UIBasics } from "@/components/(UIBasics)";

export const metadata: Metadata = assembleMetadata({
	title: "Home",
});

export default function HomePage() {
	return (
		<GenericPageContainer
			title="Albina Online | Home"
			icon={getAlbinaApiFullAddress("/data/home/icon")}
			banner={getAlbinaApiFullAddress("/data/home/banner")}>
			<UIBasics.List.Grid
				direction="row"
				backgroundColor="darkGray">
				<StyledLinkCard
					artworkUrl={getAlbinaApiFullAddress("/data/chars/icon")}
					href="/chars"
					title="Chars"
					titleAlwaysOpen
				/>
				<StyledLinkCard
					artworkUrl={getAlbinaApiFullAddress("/data/items/icon")}
					href="/items"
					title="Items"
					titleAlwaysOpen
				/>
				<StyledLinkCard
					artworkUrl={getAlbinaApiFullAddress("/data/masteries/icon")}
					href="/maestrias"
					title="Maestrias"
					titleAlwaysOpen
				/>
				<StyledLinkCard
					artworkUrl={getAlbinaApiFullAddress("/data/skills/icon")}
					href="/skills"
					title="Skills"
					titleAlwaysOpen
				/>
				<StyledLinkCard
					artworkUrl={getAlbinaApiFullAddress("/data/spells/icon")}
					href="/spells"
					title="Spells"
					titleAlwaysOpen
				/>
				<StyledLinkCard
					artworkUrl={getAlbinaApiFullAddress("/data/traits/icon")}
					href="/tracos"
					title="Traços"
					titleAlwaysOpen
				/>
				<StyledLinkCard
					artworkUrl={getAlbinaApiFullAddress("/data/races/icon")}
					href="/racas"
					title="Raças"
					titleAlwaysOpen
				/>
				<StyledLinkCard
					artworkUrl={getAlbinaApiFullAddress("/data/bestiary/icon")}
					href="/bestiario"
					title="Bestiário"
					titleAlwaysOpen
				/>
				<StyledLinkCard
					artworkUrl={getAlbinaApiFullAddress("/data/atlas/icon")}
					href="/atlas"
					title="Atlas"
					titleAlwaysOpen
				/>
				<StyledLinkCard
					artworkUrl={getAlbinaApiFullAddress("/data/users/icon")}
					href="/users"
					title="Usuários"
					titleAlwaysOpen
				/>
				<StyledLinkCard
					artworkUrl={getAlbinaApiFullAddress("/data/campaigns/icon")}
					href="/campanhas"
					title="Campanhas"
					titleAlwaysOpen
				/>
				<StyledLinkCard
					artworkUrl={getAlbinaApiFullAddress("/data/codex/icon")}
					href="/codex"
					title="Codex"
					titleAlwaysOpen
				/>
			</UIBasics.List.Grid>
		</GenericPageContainer>
	);
}
