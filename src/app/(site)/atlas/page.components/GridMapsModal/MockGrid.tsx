"use client";

import styles from "./MockGrid.module.css";
import { createPortal } from "react-dom";
import { newStyledElement } from "@setsu-tp/styled-components";
import { Dispatch, SetStateAction, useEffect, useRef, useState } from "react";
import { GridMap } from "@/libs/stp@types/dataTypes/gridMap";
import { Grid } from "@/app/(vtt)/campanhas/[campaignSlug]/vtt/page.components/VttCore/VttBoard/VirtualGridView";
import { StpMedia } from "@/components/(Design)/components/StpMedia";
import { SizingTool } from "./GridSizingTool";

const ImageGridContainer = newStyledElement.div(styles.imageGridContainer);
const MockGridContainer = newStyledElement.div(styles.mockGridContainer);

interface GridColors {
	primary: string;
	secondary: string;
}
export type GridMapSizing = Partial<{
	width: number;
	height: number;
	offsetX: number;
	offsetY: number;
}>;
interface SizeDifference {
	x: number;
	y: number;
}
export interface ImageSize {
	width: number;
	height: number;
}
export interface ImageRenderBounds {
	left: number;
	top: number;
	width: number;
	height: number;
}

export const DEFAULT_MOCK_GRID_COLORS: GridColors = {
	primary: "#FF0000",
	secondary: "#000000",
};

interface GridMapGridViewerProps {
	gridMap: GridMap;
	showGrid: boolean;
	setSizesAreExact?: Dispatch<
		SetStateAction<{
			x: number;
			y: number;
		}>
	>;
	primaryColor?: string;
	secondaryColor?: string;
	useSizingTool?: boolean;
	setSizing?: (data: GridMapSizing) => void;
	onApplyHandlerReady?: (handler: (() => void) | null) => void;
	applySizingUponAnyAction?: boolean;
	initialSizing?: GridMapSizing;
}
export function GridMapGridViewer({
	gridMap,
	showGrid,
	setSizesAreExact,
	primaryColor,
	secondaryColor,
	useSizingTool = false,
	setSizing,
	onApplyHandlerReady,
	applySizingUponAnyAction = false,
	initialSizing,
}: GridMapGridViewerProps) {
	const [imageSize, setImageSize] = useState<ImageSize>({
		width: 0,
		height: 0,
	});

	const [imageRenderBounds, setImageRenderBounds] = useState<ImageRenderBounds>(
		{
			left: 0,
			top: 0,
			width: 0,
			height: 0,
		},
	);

	const containerRef = useRef<HTMLDivElement>(null);

	useEffect(() => {
		if (!containerRef.current || !imageSize.width || !imageSize.height) return;

		const observer = new ResizeObserver(([entry]) => {
			const { width, height } = entry.contentRect;
			const scale = Math.min(
				width / imageSize.width,
				height / imageSize.height,
			);
			const renderedWidth = imageSize.width * scale;
			const renderedHeight = imageSize.height * scale;

			setImageRenderBounds({
				left: (width - renderedWidth) / 2,
				top: (height - renderedHeight) / 2,
				width: renderedWidth,
				height: renderedHeight,
			});
		});

		observer.observe(containerRef.current);
		return () => observer.disconnect();
	}, [imageSize]);

	return (
		<ImageGridContainer ref={containerRef}>
			<StpMedia
				src={gridMap.imageUrl}
				alt={gridMap.name}
				fill
				onLoad={(event) => {
					const media = event.currentTarget;
					if (!(media instanceof HTMLImageElement)) return;

					setImageSize({
						width: media.naturalWidth,
						height: media.naturalHeight,
					});
				}}
				onLoadedMetadata={(event) => {
					const media = event.currentTarget;
					if (!(media instanceof HTMLVideoElement)) return;

					setImageSize({
						width: media.videoWidth,
						height: media.videoHeight,
					});
				}}
			/>

			{showGrid && (
				<MockGrid
					width={gridMap.width}
					height={gridMap.height}
					offsetX={gridMap.offsetX}
					offsetY={gridMap.offsetY}
					imageWidth={imageSize.width}
					imageHeight={imageSize.height}
					setSizesAreExact={setSizesAreExact}
					primaryColor={primaryColor}
					secondaryColor={secondaryColor}
				/>
			)}

			{useSizingTool &&
				setSizing &&
				imageSize.width > 100 &&
				imageSize.height > 100 &&
				imageRenderBounds?.width > 0 &&
				imageRenderBounds?.height > 0 &&
				createPortal(
					<SizingTool
						imageSize={imageSize}
						setSizing={setSizing}
						imageRenderBounds={imageRenderBounds}
						containerRef={containerRef}
						onApplyHandlerReady={onApplyHandlerReady}
						applyUponAnyAction={applySizingUponAnyAction}
						initialSizing={initialSizing}
					/>,
					document.body,
				)}
		</ImageGridContainer>
	);
}

function calculateSizeDifference(
	gridWidth: number,
	gridHeight: number,
	imageWidth: number,
	imageHeight: number,
): SizeDifference {
	return {
		x: gridWidth - imageWidth,
		y: gridHeight - imageHeight,
	};
}

interface MockGridProps {
	width: number;
	height: number;
	offsetX: number;
	offsetY: number;
	imageWidth: number;
	imageHeight: number;
	primaryColor?: string;
	secondaryColor?: string;
	setSizesAreExact?: Dispatch<
		SetStateAction<{
			x: number;
			y: number;
		}>
	>;
}
export function MockGrid({
	width,
	height,
	offsetX,
	offsetY,
	imageWidth,
	imageHeight,
	primaryColor = "#FF0000",
	secondaryColor = "#000000",
	setSizesAreExact,
}: MockGridProps) {
	const containerRef = useRef<HTMLDivElement>(null);
	const [containerSize, setContainerSize] = useState({
		width: 0,
		height: 0,
	});

	useEffect(() => {
		if (!containerRef.current) return;
		const observer = new ResizeObserver(([entry]) => {
			const { width, height } = entry.contentRect;
			setContainerSize({ width, height });
		});
		observer.observe(containerRef.current);
		return () => observer.disconnect();
	}, []);

	useEffect(() => {
		if (
			!setSizesAreExact ||
			!imageWidth ||
			!imageHeight ||
			!containerSize.width ||
			!containerSize.height
		)
			return;

		const imageScale = Math.min(
			containerSize.width / imageWidth,
			containerSize.height / imageHeight,
		);

		const gridScale = Math.min(
			containerSize.width / width,
			containerSize.height / height,
		);

		const renderedGridWidth = width * gridScale;
		const renderedGridHeight = height * gridScale;
		const renderedImageWidth = imageWidth * imageScale;
		const renderedImageHeight = imageHeight * imageScale;

		setSizesAreExact(
			calculateSizeDifference(
				renderedGridWidth,
				renderedGridHeight,
				renderedImageWidth,
				renderedImageHeight,
			),
		);
	}, [
		width,
		height,
		imageWidth,
		imageHeight,
		containerSize.width,
		containerSize.height,
		setSizesAreExact,
	]);

	if (
		!imageWidth ||
		!imageHeight ||
		!containerSize.width ||
		!containerSize.height
	)
		return <MockGridContainer ref={containerRef} />;

	return (
		<MockGridContainer ref={containerRef}>
			<Grid
				viewportWidth={width}
				viewportHeight={height}
				originX={offsetX}
				originY={offsetY}
				cellSize={100}
				primaryWidth={1}
				primaryColor={primaryColor}
				primaryOpacity={1}
				secondaryWidth={1}
				secondaryColor={secondaryColor}
				secondaryOpacity={1}
			/>
		</MockGridContainer>
	);
}
