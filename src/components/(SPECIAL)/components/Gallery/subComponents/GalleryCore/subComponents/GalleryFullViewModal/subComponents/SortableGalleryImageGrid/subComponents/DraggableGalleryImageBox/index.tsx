import { newStyledElement } from "@setsu-tp/styled-components";
import styles from "./styles.module.css";
import { ImageContainer } from "../..";
import { useRef } from "react";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import {
	GalleryImageBox,
	GalleryImageBoxProps,
} from "../../../../../GalleryImageBox";

const SortableGalleryImageBoxContainer = newStyledElement.div(
	styles.sortableGalleryImageBoxContainer,
);
const DragButton = newStyledElement.button(styles.dragButton);

interface SortableGalleryImageBoxProps {
	galleryImageBoxProps: GalleryImageBoxProps;
}
export function SortableGalleryImageBox({
	galleryImageBoxProps,
}: SortableGalleryImageBoxProps) {
	const stableIdRef = useRef(
		galleryImageBoxProps.mediaFileId ?? crypto.randomUUID(),
	);
	const id = stableIdRef.current;

	const { attributes, listeners, setNodeRef, transform, transition } =
		useSortable({
			id,
		});

	const style = {
		transform: CSS.Transform.toString(transform),
		transition,
	};

	return (
		<SortableGalleryImageBoxContainer
			ref={setNodeRef}
			style={style}
			{...attributes}>
			<ImageContainer>
				<GalleryImageBox {...galleryImageBoxProps} />
			</ImageContainer>
			<DragButton {...listeners}>☰</DragButton>
		</SortableGalleryImageBoxContainer>
	);
}
