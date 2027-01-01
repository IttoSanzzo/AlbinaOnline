import { Guid } from "@/libs/stp@types";
import {
	GalleryImageActionFunction,
	GalleryImageBox,
} from "../../../GalleryImageBox";
import { UIBasics } from "@/components/(UIBasics)";
import styles from "./styles.module.css";
import { newStyledElement } from "@setsu-tp/styled-components";
import { closestCenter, DndContext, DragEndEvent } from "@dnd-kit/core";
import { authenticatedFetchAsync } from "@/utils/FetchClientTools";
import {
	arrayMove,
	rectSortingStrategy,
	SortableContext,
} from "@dnd-kit/sortable";
import { SortableGalleryImageBox } from "./subComponents/DraggableGalleryImageBox";
import { Dispatch, SetStateAction } from "react";
import { revalidateTagByClientSide } from "@/utils/ServerActions";

export const ImageContainer = newStyledElement.div(styles.imageContainer);

async function postReorderAsync(
	url: string,
	newOrder: Guid[],
): Promise<boolean> {
	const response = await authenticatedFetchAsync(url, {
		method: "PATCH",
		headers: {
			"Content-Type": "application/json",
		},
		body: JSON.stringify({
			newOrder: newOrder,
		}),
	});
	return response.ok;
}

interface SortableGalleryImageGridProps {
	url: string;
	mediaFileIds: Guid[];
	setMediaFileIds: Dispatch<SetStateAction<Guid[]>>;
	imageAction?: GalleryImageActionFunction;
	isEditable?: boolean;
}
export function SortableGalleryImageGrid({
	mediaFileIds,
	setMediaFileIds,
	url,
	imageAction,
	isEditable,
}: SortableGalleryImageGridProps) {
	if (!isEditable)
		return (
			<UIBasics.List.Grid
				style={{ height: "100%", overflowY: "scroll" }}
				direction="row"
				children={mediaFileIds.map((mediaFileId) => (
					<ImageContainer key={mediaFileId}>
						<GalleryImageBox
							mediaFileId={mediaFileId}
							clickAction={imageAction}
							withoutMargin
						/>
					</ImageContainer>
				))}
			/>
		);

	async function handleDragEnd(event: DragEndEvent) {
		const { active, over } = event;
		if (!over || active.id === over.id) return;

		const oldIndex = mediaFileIds.findIndex((id) => id == active.id);
		const newIndex = mediaFileIds.findIndex((id) => id == over.id);

		if (oldIndex === -1 || newIndex === -1) return;

		const newOrder = arrayMove(mediaFileIds, oldIndex, newIndex);

		setMediaFileIds(newOrder);
		if (!(await postReorderAsync(url, newOrder))) setMediaFileIds(mediaFileIds);
		await revalidateTagByClientSide(url);
	}

	return (
		<DndContext
			collisionDetection={closestCenter}
			onDragEnd={handleDragEnd}>
			<SortableContext
				items={mediaFileIds.map((id) => id)}
				strategy={rectSortingStrategy}>
				<UIBasics.List.Grid
					style={{ height: "100%", overflowY: "scroll" }}
					direction="row"
					children={mediaFileIds.map((mediaFileId) => (
						<SortableGalleryImageBox
							key={mediaFileId}
							galleryImageBoxProps={{
								clickAction: imageAction,
								mediaFileId: mediaFileId,
								withoutMargin: true,
							}}
						/>
					))}
				/>
			</SortableContext>
		</DndContext>
	);
}
