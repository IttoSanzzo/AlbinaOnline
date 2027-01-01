"use client";

import {
	CSSProperties,
	Dispatch,
	SetStateAction,
	useLayoutEffect,
	useRef,
	useState,
} from "react";
import { GalleryCarousel } from "./subComponents/GalleryCarousel";
import { Guid } from "@/libs/stp@types";
import { GalleryImageModal } from "./subComponents/GalleryImageModal";
import { GalleryImageActionFunctionProps } from "./subComponents/GalleryImageBox";
import { CarouselHandle } from "@/components/(UIBasics)/components/Carousel";
import { GalleryFullViewModal } from "./subComponents/GalleryFullViewModal";
import { useEventBusUpdated } from "@/libs/stp@hooks/hooks/useEventBusUpdated";

interface GalleryCoreProps {
	url: string;
	withoutMargin?: boolean;
	isEditable?: boolean;
	defaultMediaFileIds?: Guid[] | null;
	hideIfEmpty?: boolean;
	id?: string;
	style?: CSSProperties;
}
export function GalleryCore({
	url,
	withoutMargin = false,
	isEditable = true,
	hideIfEmpty = false,
	id = "galeria",
	style,
	defaultMediaFileIds = null,
}: GalleryCoreProps) {
	const [mediaFileIds, setMediaFileIds] = useState<Guid[] | null>(
		defaultMediaFileIds,
	);
	const [activeImageIndex, setActiveImageIndex] = useState<number>(0);
	const [imageModalOpenState, setImageModalOpenState] =
		useState<boolean>(false);
	const [fullViewOpenState, setFullViewOpenState] = useState<boolean>(false);
	const carouselRef = useRef<CarouselHandle>(null);

	async function reloadGalleryData(): Promise<boolean> {
		const response = await fetch(url, {
			method: "GET",
			next: {
				tags: [url],
			},
		});
		if (response.ok) setMediaFileIds(await response.json());
		return response.ok;
	}
	useEventBusUpdated(url, reloadGalleryData);
	useLayoutEffect(() => {
		if (mediaFileIds == null) reloadGalleryData();
	}, [mediaFileIds]);

	function moveImageCarousel(index: number) {
		if (carouselRef.current) carouselRef.current.moveTo(index);
	}

	function handleImageClickEvent({
		mediaFileId,
	}: GalleryImageActionFunctionProps) {
		const imageIndex = (mediaFileIds ?? []).findIndex(
			(id) => id == mediaFileId,
		);
		const newIndex = imageIndex != -1 ? imageIndex : 0;
		setActiveImageIndex(newIndex);
		setImageModalOpenState(true);
		if (carouselRef.current) carouselRef.current.moveTo(newIndex);
	}

	if (hideIfEmpty && (mediaFileIds ?? []).length == 0) return null;
	return (
		<>
			<GalleryCarousel
				id={id}
				style={style}
				mediaFileIds={mediaFileIds ?? []}
				url={url}
				imageAction={handleImageClickEvent}
				isEditable={isEditable}
				reloadGalleryData={reloadGalleryData}
				withoutMargin={withoutMargin}
				carouselRef={carouselRef}
				setFullViewOpenState={setFullViewOpenState}
			/>
			<GalleryFullViewModal
				url={url}
				mediaFileIds={mediaFileIds ?? []}
				setMediaFileIds={setMediaFileIds as Dispatch<SetStateAction<Guid[]>>}
				openState={[fullViewOpenState, setFullViewOpenState]}
				imageAction={handleImageClickEvent}
				reloadGalleryData={reloadGalleryData}
				isEditable={isEditable}
			/>
			<GalleryImageModal
				url={url}
				mediaFileIds={mediaFileIds ?? []}
				setMediaFileIds={setMediaFileIds as Dispatch<SetStateAction<Guid[]>>}
				openState={[imageModalOpenState, setImageModalOpenState]}
				imageIndexState={[activeImageIndex, setActiveImageIndex]}
				moveImageCarousel={moveImageCarousel}
				isEditable={isEditable}
			/>
		</>
	);
}
