"use client";

import { UIBasics } from "@/components/(UIBasics)";
import { Guid, LintIgnoredAny } from "@/libs/stp@types";
import { LazyLoadWrapper } from "@/components/(UTILS)/components/LazyLoadWrapper";
import styles from "./styles.module.css";
import { getAlbinaApiFullAddress } from "@/utils/AlbinaApi";
import { StpMedia } from "@/components/(Design)/components/StpMedia";

export interface GalleryImageActionFunctionProps {
	event: unknown;
	mediaFileId: Guid;
	url: string;
}
export type GalleryImageActionFunction = (
	data: GalleryImageActionFunctionProps,
) => void;

export interface GalleryImageBoxProps {
	mediaFileId: Guid;
	clickAction?: GalleryImageActionFunction;
	withoutMargin?: boolean;
}
export function GalleryImageBox({
	mediaFileId,
	clickAction,
	withoutMargin = false,
}: GalleryImageBoxProps) {
	const src = getAlbinaApiFullAddress(`/media/${mediaFileId}/file`);
	return (
		<LazyLoadWrapper>
			<UIBasics.Box
				key={mediaFileId}
				className={styles.galleryImageBox}
				withoutBorder
				withoutPadding
				withoutMargin={withoutMargin}>
				<StpMedia
					onClick={
						clickAction
							? (event: LintIgnoredAny) =>
									clickAction({
										event: event,
										mediaFileId: mediaFileId,
										url: src,
									})
							: undefined
					}
					src={src}
					alt={mediaFileId}
					fill
					sizes="100%"
					loading="lazy"
				/>
			</UIBasics.Box>
		</LazyLoadWrapper>
	);
}
