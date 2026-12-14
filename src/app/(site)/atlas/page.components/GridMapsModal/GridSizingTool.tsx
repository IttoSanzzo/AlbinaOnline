"use client";

import { newStyledElement } from "@setsu-tp/styled-components";
import styles from "./GridSizingTool.module.css";
import { CoordinatePair } from "@/libs/stp@types/utils/CoordinatePair";
import { GridMapSizing, ImageRenderBounds, ImageSize } from "./MockGrid";
import {
	Dispatch,
	RefObject,
	SetStateAction,
	useCallback,
	useEffect,
	useRef,
	useState,
} from "react";
import { StpIcon } from "@/libs/stp@icons";

const SizingToolAnchor = newStyledElement.div(styles.sizingToolAnchor);

interface SizingToolLineData {
	segments: number;
	size: number;
}
interface SizingToolData {
	anchorPosition: CoordinatePair;
	horizontal: SizingToolLineData;
	vertical: SizingToolLineData;
}

function positiveModulo(value: number, divisor: number): number {
	return ((value % divisor) + divisor) % divisor;
}
function calculateGridMapSizing(
	sizingToolData: SizingToolData,
	imageSize: ImageSize,
): GridMapSizing {
	const horizontalCellSize =
		sizingToolData.horizontal.size / sizingToolData.horizontal.segments;
	const verticalCellSize =
		sizingToolData.vertical.size / sizingToolData.vertical.segments;

	if (
		horizontalCellSize <= 0 ||
		verticalCellSize <= 0 ||
		!Number.isFinite(horizontalCellSize) ||
		!Number.isFinite(verticalCellSize)
	)
		throw new Error("Invalid GridMap sizing dimensions.");

	return {
		width: (imageSize.width / horizontalCellSize) * 100,
		height: (imageSize.height / verticalCellSize) * 100,
		offsetX:
			(positiveModulo(sizingToolData.anchorPosition.x, horizontalCellSize) /
				horizontalCellSize) *
			100,
		offsetY:
			(positiveModulo(sizingToolData.anchorPosition.y, verticalCellSize) /
				verticalCellSize) *
			100,
	};
}

interface SizingToolProps {
	imageSize: ImageSize;
	imageRenderBounds: ImageRenderBounds;
	setSizing: (data: GridMapSizing) => void;
	containerRef: RefObject<HTMLDivElement | null>;
	onApplyHandlerReady?: (handler: (() => void) | null) => void;
}
export function SizingTool({
	imageSize,
	imageRenderBounds,
	containerRef,
	setSizing,
	onApplyHandlerReady,
}: SizingToolProps) {
	const [sizingToolData, setSizingToolData] = useState<SizingToolData>({
		anchorPosition: {
			x: Math.floor(imageSize.width / 2),
			y: Math.floor(imageSize.height / 2),
		},
		horizontal: {
			segments: 2,
			size: 40,
		},
		vertical: {
			segments: 2,
			size: 40,
		},
	});

	const containerBounds = containerRef.current?.getBoundingClientRect();
	const scaleX = imageRenderBounds.width / imageSize.width;
	const scaleY = imageRenderBounds.height / imageSize.height;

	const handleSizeApply = useCallback(() => {
		try {
			setSizing(calculateGridMapSizing(sizingToolData, imageSize));
		} catch {
			setSizing({ width: 100, height: 100, offsetX: 0, offsetY: 0 });
		}
	}, [sizingToolData, imageSize, setSizing]);

	useEffect(() => {
		onApplyHandlerReady?.(handleSizeApply);

		return () => onApplyHandlerReady?.(null);
	}, [onApplyHandlerReady, handleSizeApply]);

	return (
		<SizingToolAnchor
			style={{
				left: `${(containerBounds?.left ?? 0) + imageRenderBounds.left + sizingToolData.anchorPosition.x * scaleX}px`,
				top: `${(containerBounds?.top ?? 0) + imageRenderBounds.top + sizingToolData.anchorPosition.y * scaleY}px`,
			}}>
			<SizingToolCore
				imageSize={imageSize}
				imageRenderBounds={imageRenderBounds}
				anchorPosition={sizingToolData.anchorPosition}
				containerRef={containerRef}
				setSizingToolData={setSizingToolData}
			/>

			<SizingToolLine
				type={"horizontal"}
				lineData={sizingToolData.horizontal}
				scale={scaleX}
				imageSize={imageSize}
				imageRenderBounds={imageRenderBounds}
				anchorPosition={sizingToolData.anchorPosition}
				containerRef={containerRef}
				setSizingToolData={setSizingToolData}
			/>

			<SizingToolLine
				type={"vertical"}
				lineData={sizingToolData.vertical}
				scale={scaleY}
				imageSize={imageSize}
				imageRenderBounds={imageRenderBounds}
				anchorPosition={sizingToolData.anchorPosition}
				containerRef={containerRef}
				setSizingToolData={setSizingToolData}
			/>
		</SizingToolAnchor>
	);
}

function getMaxLineSize(
	type: "horizontal" | "vertical",
	anchorPosition: CoordinatePair,
	imageSize: ImageSize,
): number {
	const anchorCoordinate =
		type === "horizontal" ? anchorPosition.x : anchorPosition.y;
	const imageLength =
		type === "horizontal" ? imageSize.width : imageSize.height;
	return Math.max(0, Math.min(1000, imageLength - anchorCoordinate));
}
function clampLineSize(size: number, maxSize: number): number {
	const minSize = Math.min(10, maxSize);
	return Math.max(minSize, Math.min(maxSize, size));
}

const SizingToolCoreContainer = newStyledElement.span(
	styles.sizingToolCoreContainer,
);

interface SizingToolCoreProps {
	setSizingToolData: Dispatch<SetStateAction<SizingToolData>>;
	imageSize: ImageSize;
	imageRenderBounds: ImageRenderBounds;
	anchorPosition: CoordinatePair;
	containerRef: RefObject<HTMLDivElement | null>;
}
function SizingToolCore({
	setSizingToolData,
	imageSize,
	imageRenderBounds,
	anchorPosition,
	containerRef,
}: SizingToolCoreProps) {
	const [isDragging, setIsDragging] = useState(false);
	const dragOffset = useRef<CoordinatePair>({ x: 0, y: 0 });
	const activePointerId = useRef<number | null>(null);

	useEffect(() => {
		if (!isDragging) return;

		function handlePointerMove(event: PointerEvent) {
			if (event.pointerId !== activePointerId.current) return;
			const container = containerRef.current;
			if (!container) return;

			const containerBounds = container.getBoundingClientRect();
			const scaleX = imageRenderBounds.width / imageSize.width;
			const scaleY = imageRenderBounds.height / imageSize.height;

			const pointerX =
				(event.clientX - containerBounds.left - imageRenderBounds.left) /
				scaleX;
			const pointerY =
				(event.clientY - containerBounds.top - imageRenderBounds.top) / scaleY;
			const x = pointerX - dragOffset.current.x;
			const y = pointerY - dragOffset.current.y;

			setSizingToolData((state) => {
				const nextAnchorPosition = {
					x: Math.max(0, Math.min(imageSize.width, x)),
					y: Math.max(0, Math.min(imageSize.height, y)),
				};

				return {
					...state,
					anchorPosition: nextAnchorPosition,
					horizontal: {
						...state.horizontal,
						size: clampLineSize(
							state.horizontal.size,
							getMaxLineSize("horizontal", nextAnchorPosition, imageSize),
						),
					},
					vertical: {
						...state.vertical,
						size: clampLineSize(
							state.vertical.size,
							getMaxLineSize("vertical", nextAnchorPosition, imageSize),
						),
					},
				};
			});
		}

		function handlePointerUp(event: PointerEvent) {
			if (event.pointerId !== activePointerId.current) return;

			activePointerId.current = null;
			setIsDragging(false);
		}

		document.addEventListener("pointermove", handlePointerMove);
		document.addEventListener("pointerup", handlePointerUp);
		document.addEventListener("pointercancel", handlePointerUp);

		return () => {
			document.removeEventListener("pointermove", handlePointerMove);
			document.removeEventListener("pointerup", handlePointerUp);
			document.removeEventListener("pointercancel", handlePointerUp);
		};
	}, [
		isDragging,
		imageSize,
		imageRenderBounds,
		containerRef,
		setSizingToolData,
	]);

	return (
		<SizingToolCoreContainer
			onPointerDown={(event) => {
				if (!event.isPrimary || event.button !== 0) return;
				const container = containerRef.current;
				if (!container) return;

				event.preventDefault();
				const containerBounds = container.getBoundingClientRect();
				const scaleX = imageRenderBounds.width / imageSize.width;
				const scaleY = imageRenderBounds.height / imageSize.height;
				const pointerX =
					(event.clientX - containerBounds.left - imageRenderBounds.left) /
					scaleX;
				const pointerY =
					(event.clientY - containerBounds.top - imageRenderBounds.top) /
					scaleY;
				dragOffset.current = {
					x: pointerX - anchorPosition.x,
					y: pointerY - anchorPosition.y,
				};
				activePointerId.current = event.pointerId;
				setIsDragging(true);
			}}>
			<StpIcon
				name={"Crosshair"}
				color={"darkGray"}
			/>
		</SizingToolCoreContainer>
	);
}

const SizingToolLineContainer = newStyledElement.span(
	styles.sizingToolLineContainer,
);
const SizingToolSegment = newStyledElement.span(styles.sizingToolSegment);
const SegmentHair = newStyledElement.span(styles.segmentHair);
const SegmentEndHair = newStyledElement.span(styles.segmentEndHair);
const RemoveSegmentButton = newStyledElement.button(styles.removeSegmentButton);
const AddSegmentButton = newStyledElement.button(styles.addSegmentButton);

interface SizingToolLineProps {
	type: "horizontal" | "vertical";
	lineData: SizingToolLineData;
	scale: number;
	imageSize: ImageSize;
	imageRenderBounds: ImageRenderBounds;
	anchorPosition: CoordinatePair;
	containerRef: RefObject<HTMLDivElement | null>;
	setSizingToolData: Dispatch<SetStateAction<SizingToolData>>;
}
function SizingToolLine({
	type,
	lineData,
	scale,
	imageSize,
	imageRenderBounds,
	anchorPosition,
	containerRef,
	setSizingToolData,
}: SizingToolLineProps) {
	return (
		<SizingToolLineContainer
			className={styles[type]}
			style={{
				[type == "vertical" ? "height" : "width"]: `${lineData.size * scale}px`,
			}}>
			{Array.from({ length: lineData.segments }).map((_, index) => {
				return (
					<SizingToolSegment
						className={styles[type]}
						key={index}
						style={{
							[type == "vertical"
								? "borderBottomLeftRadius"
								: "borderTopRightRadius"]:
								index == lineData.segments - 1 ? "var(--rd-md)" : undefined,
						}}>
						<SegmentHair className={styles[type]} />
						{index == lineData.segments - 1 && (
							<SegmentEndHair className={styles[type]} />
						)}
						{lineData.segments > 1 && index == 0 && (
							<RemoveSegmentButton
								className={styles[type]}
								onClick={() => {
									setSizingToolData((state) => ({
										...state,
										[type]: {
											...state[type],
											segments: Math.max(state[type].segments - 1, 1),
										},
									}));
								}}>
								<StpIcon
									name={type == "horizontal" ? "ArrowFatLeft" : "ArrowFatUp"}
									color={"darkerGray"}
								/>
							</RemoveSegmentButton>
						)}

						{lineData.segments < 5 && index == 0 && (
							<AddSegmentButton
								className={styles[type]}
								onClick={() => {
									setSizingToolData((state) => ({
										...state,
										[type]: {
											...state[type],
											segments: Math.min(state[type].segments + 1, 5),
										},
									}));
								}}>
								<StpIcon
									name={type == "horizontal" ? "ArrowFatRight" : "ArrowFatDown"}
									color={"darkerGray"}
								/>
							</AddSegmentButton>
						)}

						{index == lineData.segments - 1 && (
							<LineResizer
								type={type}
								lineData={lineData}
								imageSize={imageSize}
								imageRenderBounds={imageRenderBounds}
								anchorPosition={anchorPosition}
								containerRef={containerRef}
								setSizingToolData={setSizingToolData}
							/>
						)}
					</SizingToolSegment>
				);
			})}
		</SizingToolLineContainer>
	);
}

const LineResizerContainer = newStyledElement.span(styles.lineResizerContainer);

interface LineResizerProps {
	type: "horizontal" | "vertical";
	lineData: SizingToolLineData;
	imageSize: ImageSize;
	imageRenderBounds: ImageRenderBounds;
	anchorPosition: CoordinatePair;
	containerRef: RefObject<HTMLDivElement | null>;
	setSizingToolData: Dispatch<SetStateAction<SizingToolData>>;
}
function LineResizer({
	type,
	lineData,
	imageSize,
	imageRenderBounds,
	anchorPosition,
	setSizingToolData,
}: LineResizerProps) {
	const dragStart = useRef<{
		pointerPosition: number;
		size: number;
		scale: number;
		pointerId: number;
	} | null>(null);

	useEffect(() => {
		function handlePointerMove(event: PointerEvent) {
			const drag = dragStart.current;
			if (!drag || event.pointerId !== drag.pointerId) return;

			const pointerPosition =
				type === "horizontal" ? event.clientX : event.clientY;
			const size =
				drag.size + (pointerPosition - drag.pointerPosition) / drag.scale;
			const maxSize = getMaxLineSize(type, anchorPosition, imageSize);
			setSizingToolData((state) => ({
				...state,
				[type]: {
					...state[type],
					size: clampLineSize(size, maxSize),
				},
			}));
		}

		function handlePointerUp(event: PointerEvent) {
			if (event.pointerId !== dragStart.current?.pointerId) return;
			dragStart.current = null;
		}

		document.addEventListener("pointermove", handlePointerMove);
		document.addEventListener("pointerup", handlePointerUp);
		document.addEventListener("pointercancel", handlePointerUp);
		return () => {
			document.removeEventListener("pointermove", handlePointerMove);
			document.removeEventListener("pointerup", handlePointerUp);
			document.removeEventListener("pointercancel", handlePointerUp);
		};
	}, [type, imageSize, anchorPosition, setSizingToolData]);

	return (
		<LineResizerContainer
			className={styles[type]}
			onPointerDown={(event) => {
				if (!event.isPrimary || event.button !== 0) return;

				const scale =
					type === "horizontal"
						? imageRenderBounds.width / imageSize.width
						: imageRenderBounds.height / imageSize.height;

				if (scale <= 0) return;

				event.preventDefault();
				event.stopPropagation();

				dragStart.current = {
					pointerPosition:
						type === "horizontal" ? event.clientX : event.clientY,
					size: lineData.size,
					scale,
					pointerId: event.pointerId,
				};
			}}>
			<StpIcon
				name={"Crosshair"}
				color={"gray"}
			/>
		</LineResizerContainer>
	);
}
