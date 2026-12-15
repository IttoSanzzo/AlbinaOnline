"use client";

import { Guid } from "@/libs/stp@types";
import { CoordinatePair } from "@/libs/stp@types/utils/CoordinatePair";
import {
	createContext,
	ReactNode,
	useContext,
	useEffect,
	useMemo,
	useState,
} from "react";
import { createStore, StoreApi, useStore } from "zustand";
import { useVttContext } from "./VttContextProvider";

const MIN_ZOOM = 0.3;
const MAX_ZOOM = 5;
export const DEFAULT_ZOOM = 1;
const GRID_CELL_SIZE = 100;
export const PIXELS_PER_CENTIMETER = 1;

export interface VttViewportSize {
	width: number;
	height: number;
}

export interface VttVisibleWorld {
	left: number;
	top: number;
	right: number;
	bottom: number;
	width: number;
	height: number;
}

export type VisibilityMode = "center" | "partial" | "full" | "partial-extra";
export type CameraAnimationEasing = "linear" | "smooth";

export interface VttBounds {
	x: number;
	y: number;
	width?: number;
	height?: number;
}

export interface VttCamera {
	x: number;
	y: number;
	zoom: number;
}

export interface VttCameraAnimationOptions {
	position: CoordinatePair;
	zoom?: number;
	duration?: number;
	easing?: CameraAnimationEasing;
}

export function isVisible(
	bounds: VttBounds,
	visibleWorld: VttVisibleWorld,
	mode?: VisibilityMode,
	padding?: number,
): boolean {
	const visibilityMode = mode ?? "partial";
	const visibilityPadding = padding ?? 0;
	const expansion = visibilityMode === "partial-extra" ? visibilityPadding : 0;
	const inset = visibilityMode === "partial-extra" ? 0 : visibilityPadding;

	const left = visibleWorld.left + inset - expansion;
	const right = visibleWorld.right - inset + expansion;
	const top = visibleWorld.top + inset - expansion;
	const bottom = visibleWorld.bottom - inset + expansion;

	if (visibilityMode === "center") {
		return (
			bounds.x >= left &&
			bounds.x <= right &&
			bounds.y >= top &&
			bounds.y <= bottom
		);
	}

	const halfWidth = (bounds.width ?? 0) / 2;
	const halfHeight = (bounds.height ?? 0) / 2;
	const boundsLeft = bounds.x - halfWidth;
	const boundsRight = bounds.x + halfWidth;
	const boundsTop = bounds.y - halfHeight;
	const boundsBottom = bounds.y + halfHeight;

	switch (visibilityMode) {
		case "partial":
		case "partial-extra":
			return (
				boundsRight >= left &&
				boundsLeft <= right &&
				boundsBottom >= top &&
				boundsTop <= bottom
			);

		case "full":
			return (
				boundsLeft >= left &&
				boundsRight <= right &&
				boundsTop >= top &&
				boundsBottom <= bottom
			);
	}
}

export interface VttViewportState {
	vttId: Guid | null;
	sceneId: Guid | null;
	viewport: VttViewportSize;
	camera: VttCamera;
	isCameraAnimating: boolean;
	pixelsPerCentimeter: number;
	pixelScale: number;
	gridCellSize: number;
	cullingMargin: number;
	visibleWorld: VttVisibleWorld;
	isVisible: (
		bounds: VttBounds,
		mode?: VisibilityMode,
		padding?: number,
	) => boolean;
	worldToScreen: (position: CoordinatePair) => CoordinatePair;
	screenToWorld: (position: CoordinatePair) => CoordinatePair;
	setCameraPosition: (x: number, y: number) => void;
	moveCamera: (deltaX: number, deltaY: number) => void;
	setZoom: (zoom: number) => void;
	zoomAt: (screenPosition: CoordinatePair, zoom: number) => void;
	animateCamera: (options: VttCameraAnimationOptions) => void;
	cancelCameraAnimation: () => void;
	resetCamera: () => void;
	resetPosition: () => void;
	resetZoom: () => void;
}

const VttViewportStoreContext =
	createContext<StoreApi<VttViewportState> | null>(null);

interface VttViewportContextProviderProps {
	children: ReactNode;
}

export function clampZoom(zoom: number): number {
	return Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, zoom));
}

function getVisibleWorld(
	camera: VttCamera,
	viewport: VttViewportSize,
): VttVisibleWorld {
	const scale = PIXELS_PER_CENTIMETER * camera.zoom;
	const left = camera.x - viewport.width / 2 / scale;
	const top = camera.y - viewport.height / 2 / scale;
	const right = camera.x + viewport.width / 2 / scale;
	const bottom = camera.y + viewport.height / 2 / scale;

	return {
		left,
		top,
		right,
		bottom,
		width: right - left,
		height: bottom - top,
	};
}

function getCameraAnimationProgress(
	progress: number,
	easing: CameraAnimationEasing,
): number {
	switch (easing) {
		case "smooth":
		default:
			return progress < 0.5
				? 4 * progress * progress * progress
				: 1 - Math.pow(-2 * progress + 2, 3) / 2;

		case "linear":
			return progress;
	}
}

function createVttViewportStore(
	vttId: Guid | null,
	sceneId: Guid | null,
): StoreApi<VttViewportState> {
	const initialCamera: VttCamera = {
		x: 0,
		y: 0,
		zoom: DEFAULT_ZOOM,
	};
	const initialViewport: VttViewportSize = {
		width: 0,
		height: 0,
	};

	return createStore<VttViewportState>()((set, get) => {
		let animationFrameId: number | null = null;

		const cancelCameraAnimation = () => {
			if (animationFrameId !== null) {
				cancelAnimationFrame(animationFrameId);
				animationFrameId = null;
			}

			if (get().isCameraAnimating) {
				set({ isCameraAnimating: false });
			}
		};

		const updateCamera = (camera: VttCamera) => {
			const pixelScale = PIXELS_PER_CENTIMETER * camera.zoom;

			set({
				camera,
				pixelScale,
				visibleWorld: getVisibleWorld(camera, get().viewport),
			});
		};

		return {
			vttId,
			sceneId,
			viewport: initialViewport,
			camera: initialCamera,
			isCameraAnimating: false,
			pixelsPerCentimeter: PIXELS_PER_CENTIMETER,
			pixelScale: PIXELS_PER_CENTIMETER * DEFAULT_ZOOM,
			gridCellSize: GRID_CELL_SIZE,
			cullingMargin: 0,
			visibleWorld: getVisibleWorld(initialCamera, initialViewport),

			isVisible: (bounds, mode, padding) => {
				const state = get();
				const visibilityPadding =
					mode === "partial-extra"
						? (padding ?? state.cullingMargin / state.pixelScale)
						: padding;

				return isVisible(bounds, state.visibleWorld, mode, visibilityPadding);
			},

			worldToScreen: (position) => {
				const { camera, viewport, pixelScale } = get();

				return {
					x: (position.x - camera.x) * pixelScale + viewport.width / 2,
					y: (position.y - camera.y) * pixelScale + viewport.height / 2,
				};
			},

			screenToWorld: (position) => {
				const { camera, viewport, pixelScale } = get();

				return {
					x: (position.x - viewport.width / 2) / pixelScale + camera.x,
					y: (position.y - viewport.height / 2) / pixelScale + camera.y,
				};
			},

			setCameraPosition: (x, y) => {
				cancelCameraAnimation();
				updateCamera({ ...get().camera, x, y });
			},

			moveCamera: (deltaX, deltaY) => {
				cancelCameraAnimation();

				const { camera } = get();

				updateCamera({
					...camera,
					x: camera.x + deltaX,
					y: camera.y + deltaY,
				});
			},

			setZoom: (zoom) => {
				cancelCameraAnimation();
				updateCamera({ ...get().camera, zoom: clampZoom(zoom) });
			},

			zoomAt: (screenPosition, zoom) => {
				cancelCameraAnimation();

				const { camera, viewport, pixelScale } = get();
				const nextZoom = clampZoom(zoom);
				const nextPixelScale = PIXELS_PER_CENTIMETER * nextZoom;

				const worldPosition = {
					x: Math.round(
						camera.x + (screenPosition.x - viewport.width / 2) / pixelScale,
					),
					y: Math.round(
						camera.y + (screenPosition.y - viewport.height / 2) / pixelScale,
					),
				};

				updateCamera({
					x: Math.round(
						worldPosition.x -
							(screenPosition.x - viewport.width / 2) / nextPixelScale,
					),
					y: Math.round(
						worldPosition.y -
							(screenPosition.y - viewport.height / 2) / nextPixelScale,
					),
					zoom: nextZoom,
				});
			},

			animateCamera: ({
				position,
				zoom,
				duration = 1000,
				easing = "smooth",
			}) => {
				cancelCameraAnimation();

				const startCamera = get().camera;
				const targetCamera: VttCamera = {
					x: position.x,
					y: position.y,
					zoom: clampZoom(zoom ?? startCamera.zoom),
				};

				const animationDuration = Math.max(
					0,
					Number.isFinite(duration) ? duration : 0,
				);

				if (animationDuration === 0) {
					updateCamera(targetCamera);
					return;
				}

				const startTime = performance.now();

				set({ isCameraAnimating: true });

				const animate = (currentTime: number) => {
					const elapsed = currentTime - startTime;
					const progress = Math.min(elapsed / animationDuration, 1);
					const easedProgress = getCameraAnimationProgress(progress, easing);

					updateCamera({
						x: startCamera.x + (targetCamera.x - startCamera.x) * easedProgress,
						y: startCamera.y + (targetCamera.y - startCamera.y) * easedProgress,
						zoom:
							startCamera.zoom +
							(targetCamera.zoom - startCamera.zoom) * easedProgress,
					});

					if (progress < 1) {
						animationFrameId = requestAnimationFrame(animate);
					} else {
						animationFrameId = null;
						set({ isCameraAnimating: false });
					}
				};

				animationFrameId = requestAnimationFrame(animate);
			},

			cancelCameraAnimation,

			resetCamera: () => {
				cancelCameraAnimation();
				updateCamera(initialCamera);
			},

			resetPosition: () => {
				cancelCameraAnimation();
				updateCamera({ ...get().camera, x: 0, y: 0 });
			},

			resetZoom: () => {
				cancelCameraAnimation();
				updateCamera({ ...get().camera, zoom: DEFAULT_ZOOM });
			},
		};
	});
}

export function VttViewportContextProvider({
	children,
}: VttViewportContextProviderProps) {
	const vttId = useVttContext((state) => state.vttId);
	const activeSceneId = useVttContext((state) => state.activeSceneId);
	const [store] = useState(() => createVttViewportStore(vttId, activeSceneId));
	const [loadedStorageKey, setLoadedStorageKey] = useState<string | null>(null);

	const storageKey = useMemo(
		() => (vttId ? `vttId=${vttId}|scene=${activeSceneId}|camera` : null),
		[vttId, activeSceneId],
	);

	useEffect(() => {
		store.setState({ vttId, sceneId: activeSceneId });
	}, [store, vttId, activeSceneId]);

	useEffect(() => {
		const handleResize = () => {
			const viewport = {
				width: window.innerWidth,
				height: window.innerHeight,
			};

			store.setState((state) => ({
				viewport,
				cullingMargin: Math.max(viewport.width, viewport.height) * 0.5,
				visibleWorld: getVisibleWorld(state.camera, viewport),
			}));
		};

		handleResize();
		window.addEventListener("resize", handleResize);
		return () => window.removeEventListener("resize", handleResize);
	}, [store]);

	useEffect(() => {
		return () => store.getState().cancelCameraAnimation();
	}, [store]);

	useEffect(() => {
		if (!storageKey) {
			setLoadedStorageKey(null);
			return;
		}

		let camera: VttCamera = {
			x: 0,
			y: 0,
			zoom: DEFAULT_ZOOM,
		};

		try {
			const stored = localStorage.getItem(storageKey);

			if (stored) {
				const parsed = JSON.parse(stored) as Partial<VttCamera>;

				camera = {
					x: parsed.x ?? 0,
					y: parsed.y ?? 0,
					zoom: clampZoom(parsed.zoom ?? DEFAULT_ZOOM),
				};
			}
		} catch {
			try {
				localStorage.removeItem(storageKey);
			} catch {
				// Storage may be unavailable in the current browser context.
			}
		}

		store.setState((state) => ({
			camera,
			pixelScale: PIXELS_PER_CENTIMETER * camera.zoom,
			visibleWorld: getVisibleWorld(camera, state.viewport),
		}));
		setLoadedStorageKey(storageKey);
	}, [store, storageKey]);

	useEffect(() => {
		if (!storageKey || loadedStorageKey !== storageKey) return;

		const unsubscribe = store.subscribe((state, previousState) => {
			if (state.camera === previousState.camera) return;

			try {
				localStorage.setItem(storageKey, JSON.stringify(state.camera));
			} catch {
				// Storage may be unavailable or full.
			}
		});

		try {
			localStorage.setItem(storageKey, JSON.stringify(store.getState().camera));
		} catch {
			// Storage may be unavailable or full.
		}

		return unsubscribe;
	}, [store, storageKey, loadedStorageKey]);

	return (
		<VttViewportStoreContext.Provider value={store}>
			{children}
		</VttViewportStoreContext.Provider>
	);
}

export function useVttViewportStoreApi(): StoreApi<VttViewportState> {
	const store = useContext(VttViewportStoreContext);

	if (!store)
		throw new Error(
			"useVttViewportStoreApi must be used inside a VttViewportContextProvider.",
		);

	return store;
}

export function useVttViewportStore<T>(
	selector: (state: VttViewportState) => T,
): T {
	return useStore(useVttViewportStoreApi(), selector);
}
