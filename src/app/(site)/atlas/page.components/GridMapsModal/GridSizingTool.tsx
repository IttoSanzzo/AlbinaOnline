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
type ApplySizingHandler = () => void;

const MAX_SEGMENTS = 100;
const DEFAULT_SEGMENTS = 5;

function positiveModulo(value: number, divisor: number): number {
	return ((value % divisor) + divisor) % divisor;
}
function calculateAxisOffset(position: number, cellSize: number): number {
	const offset = (positiveModulo(position, cellSize) / cellSize) * 100;
	return positiveModulo(Math.round(offset / 10) * 10, 100);
}

function calculateGridMapSizing(
	sizingToolData: SizingToolData,
	imageSize: ImageSize,
): GridMapSizing {
	const { horizontal, vertical, anchorPosition } = sizingToolData;

	const horizontalCellSize = horizontal.size / horizontal.segments;
	const verticalCellSize = vertical.size / vertical.segments;

	if (
		imageSize.width <= 0 ||
		imageSize.height <= 0 ||
		!Number.isFinite(imageSize.width) ||
		!Number.isFinite(imageSize.height) ||
		horizontalCellSize <= 0 ||
		verticalCellSize <= 0 ||
		!Number.isFinite(horizontalCellSize) ||
		!Number.isFinite(verticalCellSize) ||
		!Number.isFinite(anchorPosition.x) ||
		!Number.isFinite(anchorPosition.y)
	)
		throw new Error("Invalid GridMap sizing dimensions.");

	function calculateAxisSize(imageLength: number, cellSize: number): number {
		const cellCount = imageLength / cellSize;
		const fullCells = Math.floor(cellCount + 1e-10);
		const remainingSize = imageLength - fullCells * cellSize;

		const partialCell =
			Math.floor((remainingSize / cellSize) * 10 + 1e-10) * 10;

		return fullCells * 100 + partialCell;
	}

	return {
		width: calculateAxisSize(imageSize.width, horizontalCellSize),
		height: calculateAxisSize(imageSize.height, verticalCellSize),
		offsetX: calculateAxisOffset(anchorPosition.x, horizontalCellSize),
		offsetY: calculateAxisOffset(anchorPosition.y, verticalCellSize),
	};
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

function synchronizeLineSizes(
	state: SizingToolData,
	cellSize: number,
	scaleX: number,
	scaleY: number,
	imageSize: ImageSize,
): SizingToolData {
	if (
		scaleX <= 0 ||
		scaleY <= 0 ||
		!Number.isFinite(scaleX) ||
		!Number.isFinite(scaleY) ||
		state.horizontal.segments <= 0 ||
		state.vertical.segments <= 0
	)
		return state;

	const maxHorizontalCellSize =
		(getMaxLineSize("horizontal", state.anchorPosition, imageSize) * scaleX) /
		state.horizontal.segments;

	const maxVerticalCellSize =
		(getMaxLineSize("vertical", state.anchorPosition, imageSize) * scaleY) /
		state.vertical.segments;

	const synchronizedCellSize = Math.max(
		0,
		Math.min(cellSize, maxHorizontalCellSize, maxVerticalCellSize),
	);

	return {
		...state,
		horizontal: {
			...state.horizontal,
			size: (synchronizedCellSize * state.horizontal.segments) / scaleX,
		},
		vertical: {
			...state.vertical,
			size: (synchronizedCellSize * state.vertical.segments) / scaleY,
		},
	};
}

function createInitialSizingToolData(
	initialSizing: GridMapSizing | undefined,
	imageSize: ImageSize,
	imageRenderBounds: ImageRenderBounds,
): SizingToolData {
	console.log(initialSizing);
	console.log(imageSize);
	console.log(imageRenderBounds);

	const defaultData: SizingToolData = {
		anchorPosition: {
			x: 0,
			y: 0,
		},
		horizontal: {
			segments: DEFAULT_SEGMENTS,
			size: 200,
		},
		vertical: {
			segments: DEFAULT_SEGMENTS,
			size: 200,
		},
	};

	if (!initialSizing) return defaultData;

	const initialWidth = initialSizing.width ?? 0;
	const initialHeight = initialSizing.height ?? 0;
	const initialOffsetX = initialSizing.offsetX ?? 0;
	const initialOffsetY = initialSizing.offsetY ?? 0;

	if (
		imageSize.width <= 0 ||
		imageSize.height <= 0 ||
		imageRenderBounds.width <= 0 ||
		imageRenderBounds.height <= 0 ||
		!Number.isFinite(initialWidth) ||
		!Number.isFinite(initialHeight) ||
		!Number.isFinite(initialOffsetX) ||
		!Number.isFinite(initialOffsetY) ||
		initialWidth <= 0 ||
		initialHeight <= 0
	)
		return defaultData;

	const horizontalCellSize = imageSize.width / (initialWidth / 100);
	const verticalCellSize = imageSize.height / (initialHeight / 100);

	if (
		!Number.isFinite(horizontalCellSize) ||
		!Number.isFinite(verticalCellSize) ||
		horizontalCellSize <= 0 ||
		verticalCellSize <= 0
	)
		return defaultData;

	const anchorPosition = {
		x: (initialOffsetX / 100) * horizontalCellSize,
		y: (initialOffsetY / 100) * verticalCellSize,
	};

	return {
		anchorPosition,
		horizontal: {
			segments: DEFAULT_SEGMENTS,
			size: horizontalCellSize * DEFAULT_SEGMENTS,
		},
		vertical: {
			segments: DEFAULT_SEGMENTS,
			size: verticalCellSize * DEFAULT_SEGMENTS,
		},
	};
}

interface SizingToolProps {
	imageSize: ImageSize;
	imageRenderBounds: ImageRenderBounds;
	setSizing: (data: GridMapSizing) => void;
	containerRef: RefObject<HTMLDivElement | null>;
	initialSizing?: GridMapSizing;
	onApplyHandlerReady?: (handler: ApplySizingHandler | null) => void;
	applyUponAnyAction?: boolean;
}
export function SizingTool({
	imageSize,
	imageRenderBounds,
	containerRef,
	setSizing,
	initialSizing,
	onApplyHandlerReady,
	applyUponAnyAction = false,
}: SizingToolProps) {
	const [sizingToolData, setSizingToolData] = useState<SizingToolData>(() =>
		createInitialSizingToolData(initialSizing, imageSize, imageRenderBounds),
	);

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

	useEffect(() => {
		if (applyUponAnyAction) handleSizeApply();
	}, [applyUponAnyAction, handleSizeApply, sizingToolData]);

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

			if (
				scaleX <= 0 ||
				scaleY <= 0 ||
				!Number.isFinite(scaleX) ||
				!Number.isFinite(scaleY)
			)
				return;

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

				const nextState = {
					...state,
					anchorPosition: nextAnchorPosition,
				};

				const currentCellSize =
					(state.horizontal.size * scaleX) / state.horizontal.segments;

				return synchronizeLineSizes(
					nextState,
					currentCellSize,
					scaleX,
					scaleY,
					imageSize,
				);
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

				const scaleX = imageRenderBounds.width / imageSize.width;
				const scaleY = imageRenderBounds.height / imageSize.height;

				if (
					scaleX <= 0 ||
					scaleY <= 0 ||
					!Number.isFinite(scaleX) ||
					!Number.isFinite(scaleY)
				)
					return;

				event.preventDefault();
				const containerBounds = container.getBoundingClientRect();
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
	const scaleX = imageRenderBounds.width / imageSize.width;
	const scaleY = imageRenderBounds.height / imageSize.height;

	function changeSegments(change: number) {
		setSizingToolData((state) => {
			const nextSegments = Math.max(
				1,
				Math.min(MAX_SEGMENTS, state[type].segments + change),
			);

			if (nextSegments === state[type].segments) return state;

			const currentCellSize =
				(state[type].size * (type === "horizontal" ? scaleX : scaleY)) /
				state[type].segments;

			return synchronizeLineSizes(
				{
					...state,
					[type]: {
						...state[type],
						segments: nextSegments,
					},
				},
				currentCellSize,
				scaleX,
				scaleY,
				imageSize,
			);
		});
	}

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
								onClick={() => changeSegments(-1)}>
								<StpIcon
									name={type == "horizontal" ? "ArrowFatLeft" : "ArrowFatUp"}
									color={"darkerGray"}
								/>
							</RemoveSegmentButton>
						)}

						{index == 0 && (
							<AddSegmentButton
								className={styles[type]}
								disabled={lineData.segments >= MAX_SEGMENTS}
								onClick={() => changeSegments(1)}>
								<StpIcon
									name={type == "horizontal" ? "ArrowFatRight" : "ArrowFatDown"}
									color={"darkerGray"}
								/>
							</AddSegmentButton>
						)}

						{index == lineData.segments - 1 && (
							<LineResizer
								type={type}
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
	imageSize: ImageSize;
	imageRenderBounds: ImageRenderBounds;
	anchorPosition: CoordinatePair;
	containerRef: RefObject<HTMLDivElement | null>;
	setSizingToolData: Dispatch<SetStateAction<SizingToolData>>;
}

function LineResizer({
	type,
	imageSize,
	imageRenderBounds,
	anchorPosition,
	containerRef,
	setSizingToolData,
}: LineResizerProps) {
	const dragStart = useRef<{
		scale: number;
		pointerId: number;
	} | null>(null);

	useEffect(() => {
		function handlePointerMove(event: PointerEvent) {
			const drag = dragStart.current;
			if (!drag || event.pointerId !== drag.pointerId) return;

			const container = containerRef.current;
			if (!container) return;

			const containerBounds = container.getBoundingClientRect();
			const pointerPosition =
				type === "horizontal" ? event.clientX : event.clientY;
			const containerStart =
				type === "horizontal" ? containerBounds.left : containerBounds.top;
			const imageRenderStart =
				type === "horizontal" ? imageRenderBounds.left : imageRenderBounds.top;
			const anchorCoordinate =
				type === "horizontal" ? anchorPosition.x : anchorPosition.y;
			const pointerImagePosition =
				(pointerPosition +
					(type === "horizontal" ? 2 : 0) -
					containerStart -
					imageRenderStart) /
				drag.scale;
			const requestedSize = pointerImagePosition - anchorCoordinate;

			const scaleX = imageRenderBounds.width / imageSize.width;
			const scaleY = imageRenderBounds.height / imageSize.height;

			if (
				scaleX <= 0 ||
				scaleY <= 0 ||
				!Number.isFinite(scaleX) ||
				!Number.isFinite(scaleY)
			)
				return;

			setSizingToolData((state) => {
				const currentLine = state[type];
				const requestedCellSize =
					(requestedSize * (type === "horizontal" ? scaleX : scaleY)) /
					currentLine.segments;

				return synchronizeLineSizes(
					state,
					Math.max(0, requestedCellSize),
					scaleX,
					scaleY,
					imageSize,
				);
			});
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
	}, [
		type,
		imageSize,
		imageRenderBounds,
		anchorPosition,
		containerRef,
		setSizingToolData,
	]);

	return (
		<LineResizerContainer
			className={styles[type]}
			onPointerDown={(event) => {
				if (!event.isPrimary || event.button !== 0) return;

				const scale =
					type === "horizontal"
						? imageRenderBounds.width / imageSize.width
						: imageRenderBounds.height / imageSize.height;

				if (scale <= 0 || !Number.isFinite(scale)) return;

				event.preventDefault();
				event.stopPropagation();

				dragStart.current = {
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
