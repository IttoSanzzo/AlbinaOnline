import { newStyledElement } from "@setsu-tp/styled-components";
import styles from "./styles.module.css";
import { ImageModal } from "../ImageModal";
import { StpMedia } from "../../../StpMedia";

const PageIconContainer = newStyledElement.div(styles.pageIconContainer);

interface PageIconProps {
	iconSrc: string;
	borderColor?: string;
	borderOpacity: number;
}
export function PageIcon({
	iconSrc,
	borderColor,
	borderOpacity,
}: PageIconProps) {
	return (
		<PageIconContainer>
			<ImageModal
				url={iconSrc}
				withTTL
			/>
			<StpMedia
				src={iconSrc}
				alt="Page's icon"
				width={120}
				height={120}
				quality={100}
				preload
				loading={"eager"}
				fetchPriority={"high"}
				style={
					borderColor
						? {
								backgroundColor: `${borderColor}${borderOpacity}`,
							}
						: undefined
				}
			/>
		</PageIconContainer>
	);
}
