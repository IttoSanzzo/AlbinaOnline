"use client";

import { Dialog } from "@/libs/stp@radix";
import Image from "next/image";
import { newStyledElement } from "@setsu-tp/styled-components";
import styles from "./styles.module.css";
import { Dispatch, SetStateAction } from "react";
import { Guid } from "@/libs/stp@types";
import { authenticatedFetchAsync } from "@/utils/FetchClientTools";
import { StpIcon } from "@/libs/stp@icons";
import { revalidateTagByClientSide } from "@/utils/ServerActions";
import { getAlbinaApiFullAddress } from "@/utils/AlbinaApi";

const LateralButtonsContainer = newStyledElement.div(
	styles.lateralButtonsContainer,
);
const LateralButton = newStyledElement.button(styles.lateralButton);
const ChangeImageButton = newStyledElement.button(styles.changeImageButton);

interface GalleryImageModalProps {
	url: string;
	mediaFileIds: Guid[];
	imageIndexState: [number, Dispatch<SetStateAction<number>>];
	openState: [boolean, Dispatch<SetStateAction<boolean>>];
	setMediaFileIds: Dispatch<SetStateAction<Guid[]>>;
	moveImageCarousel?: (index: number) => void;
	isEditable?: boolean;
}
export function GalleryImageModal({
	url,
	mediaFileIds,
	imageIndexState,
	openState,
	setMediaFileIds,
	moveImageCarousel,
	isEditable = false,
}: GalleryImageModalProps) {
	if (mediaFileIds.length == 0 || openState[0] == false) return null;
	const activeMediaFileId = mediaFileIds[imageIndexState[0]];

	function moveToPreviousImage() {
		let newIndex = imageIndexState[0] - 1;
		if (newIndex < 0) newIndex = mediaFileIds.length - 1;
		imageIndexState[1](newIndex);
		if (moveImageCarousel) moveImageCarousel(newIndex);
	}
	function moveToNextImage() {
		let newIndex = imageIndexState[0] + 1;
		if (newIndex > mediaFileIds.length - 1) newIndex = 0;
		imageIndexState[1](newIndex);
		if (moveImageCarousel) moveImageCarousel(newIndex);
	}
	async function downloadImage() {
		const dataResponse = await fetch(
			getAlbinaApiFullAddress(`/media/${activeMediaFileId}`),
			{ method: "GET" },
		);
		if (!dataResponse.ok) return;
		const fileResponse = await fetch(
			getAlbinaApiFullAddress(`/media/${activeMediaFileId}/file`),
			{ method: "GET" },
		);
		if (!fileResponse.ok) return;

		const blob = await fileResponse.blob();
		const data = await dataResponse.json();

		const imageUrl = window.URL.createObjectURL(blob);
		const link = document.createElement("a");
		link.href = imageUrl;
		link.download = data.originalFileName;

		document.body.appendChild(link);
		link.click();
		link.remove();

		window.URL.revokeObjectURL(url);
	}
	async function deleteImage() {
		const response = await authenticatedFetchAsync(
			`${url}?mediaFileId=${activeMediaFileId}`,
			{ method: "DELETE" },
		);
		if (!response.ok) return;
		if (imageIndexState[0] == mediaFileIds.length - 1) {
			imageIndexState[1](0);
			if (moveImageCarousel) moveImageCarousel(0);
		}
		if (mediaFileIds.length == 1) openState[1](false);
		await revalidateTagByClientSide(url);
		setMediaFileIds(await response.json());
	}

	return (
		<Dialog.Root
			open={openState[0]}
			onOpenChange={openState[1]}>
			<Dialog.Portal>
				<Dialog.Overlay>
					<Dialog.Content
						className={styles.modalContent}
						onKeyDownCapture={async (event) => {
							event.preventDefault();
							switch (event.key) {
								case "ArrowLeft":
								case "A":
								case "a":
									moveToPreviousImage();
									break;
								case "ArrowRight":
								case "D":
								case "d":
									moveToNextImage();
									break;
								case "ArrowDown":
								case "S":
								case "s":
									downloadImage();
									break;
								case "Delete":
									deleteImage();
									break;
							}
						}}>
						<Dialog.Title />
						<Dialog.Description />
						<Image
							src={getAlbinaApiFullAddress(`/media/${activeMediaFileId}/file`)}
							alt={activeMediaFileId}
							fill
							sizes="100%"
							loading="lazy"
						/>
						{mediaFileIds.length > 1 && (
							<>
								<ChangeImageButton
									className={styles.previousImage}
									onClick={() => moveToPreviousImage()}>
									<StpIcon
										name="ArrowLeft"
										style="regular"
									/>
								</ChangeImageButton>
								<ChangeImageButton
									className={styles.nextImage}
									onClick={() => moveToNextImage()}>
									<StpIcon
										name="ArrowRight"
										style="regular"
									/>
								</ChangeImageButton>
							</>
						)}

						<LateralButtonsContainer>
							<LateralButton onClick={downloadImage}>
								<StpIcon
									name="DownloadSimple"
									style="regular"
								/>
							</LateralButton>
							{isEditable && (
								<LateralButton onClick={deleteImage}>
									<StpIcon
										name="Trash"
										style="regular"
									/>
								</LateralButton>
							)}
						</LateralButtonsContainer>
					</Dialog.Content>
				</Dialog.Overlay>
			</Dialog.Portal>
		</Dialog.Root>
	);
}
