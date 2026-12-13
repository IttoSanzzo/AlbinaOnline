import { newStyledElement } from "@setsu-tp/styled-components";
import styles from "./styles.module.css";
import { ImageModal } from "../ImageModal";
import { StpMedia } from "../../../StpMedia";

const PageBannerContainer = newStyledElement.div(styles.pageBannerContainer);

interface PageBannerProps {
	bannerSrc: string;
}
export function PageBanner({ bannerSrc }: PageBannerProps) {
	return (
		<PageBannerContainer>
			<ImageModal
				url={bannerSrc}
				withTTL
			/>
			<StpMedia
				src={bannerSrc}
				alt="Page's banner"
				sizes="100vw"
				fill={true}
				quality={90}
				preload
				loading={"eager"}
				fetchPriority={"high"}
			/>
		</PageBannerContainer>
	);
}
