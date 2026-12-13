"use client";

import Image, { ImageProps } from "next/image";
import { CSSProperties, VideoHTMLAttributes, useEffect, useState } from "react";

type MediaType = "image" | "video";

type MediaTypeCacheEntry = {
	type: MediaType;
	expiresAt: number;
};

const mediaTypeCache = new Map<string, MediaTypeCacheEntry>();
const mediaTypeRequests = new Map<string, Promise<MediaType>>();

const DEFAULT_LOADING_IMAGE = `data:image/svg+xml,${encodeURIComponent(`
	<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128">
		<rect width="128" height="128" fill="#202027" fill-opacity=".55"/>
		<rect x="20" y="20" width="88" height="88" rx="12" fill="#303039" fill-opacity=".65"/>
		<circle cx="64" cy="64" r="23" fill="none" stroke="#777783" stroke-width="5" stroke-dasharray="35 15">
			<animateTransform attributeName="transform" type="rotate" from="0 64 64" to="360 64 64" dur="2s" repeatCount="indefinite"/>
		</circle>
	</svg>
`)}`;

const DEFAULT_FALLBACK_IMAGE = `data:image/svg+xml,${encodeURIComponent(`
	<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128">
		<rect width="128" height="128" fill="#202027"/>
		<rect x="20" y="20" width="88" height="88" rx="12" fill="#303039"/>
		<rect x="35" y="38" width="58" height="45" rx="5" fill="none" stroke="#777783" stroke-width="5"/>
		<circle cx="75" cy="51" r="7" fill="#777783"/>
		<path d="M39 77 L55 60 L67 72 L77 62 L89 77" fill="none" stroke="#777783" stroke-width="5" stroke-linejoin="round"/>
		<path d="M37 96 L91 32" stroke="#d45c62" stroke-width="5" stroke-linecap="round"/>
	</svg>
`)}`;

type BasicMediaOptions = {
	retry?: boolean;
	maxAttempts?: number;
	retryDelayMs?: number;
	headCacheDurationMs?: number;
	loadingPlaceholder?: string | false;
	fallbackImage?: string | false;
	assumeImageOnHeadFailure?: boolean;
};

type BasicMediaProps = {
	src: string;
	onLoad?: (
		event: React.SyntheticEvent<HTMLImageElement | HTMLVideoElement>,
	) => void;
	onLoadedMetadata?: (event: React.SyntheticEvent<HTMLVideoElement>) => void;
	onError?: (
		event: React.SyntheticEvent<HTMLImageElement | HTMLVideoElement>,
	) => void;
} & BasicMediaOptions &
	(
		| Omit<ImageProps, "src" | "onLoad" | "onError" | "onLoadedMetadata">
		| Omit<
				VideoHTMLAttributes<HTMLVideoElement>,
				"src" | "onLoad" | "onError" | "onLoadedMetadata"
		  >
	);

type AttemptState = {
	src: string;
	attempt: number;
	status: "loading" | "loaded" | "retrying" | "failed";
};

function addRetryParameter(src: string, attempt: number) {
	const hashIndex = src.indexOf("#");
	const hash = hashIndex >= 0 ? src.slice(hashIndex) : "";
	const base = hashIndex >= 0 ? src.slice(0, hashIndex) : src;

	const separator = base.includes("?") ? "&" : "?";

	return `${base}${separator}__mediaRetry=${attempt}${hash}`;
}

async function getMediaType(
	src: string,
	cacheDurationMs: number,
): Promise<MediaType> {
	const cached = mediaTypeCache.get(src);

	if (cached && cached.expiresAt > Date.now()) return cached.type;

	if (cached) mediaTypeCache.delete(src);

	const existingRequest = mediaTypeRequests.get(src);

	if (existingRequest) return existingRequest;

	const request = (async () => {
		const response = await fetch(src, {
			method: "HEAD",
		});

		if (!response.ok)
			throw new Error(`Unable to determine media type: ${response.status}`);

		const contentType = response.headers.get("content-type")?.toLowerCase();

		const type = contentType?.startsWith("video/")
			? "video"
			: contentType?.startsWith("image/")
				? "image"
				: null;

		if (!type) throw new Error("Unsupported media type");

		if (cacheDurationMs > 0) {
			mediaTypeCache.set(src, {
				type,
				expiresAt: Date.now() + cacheDurationMs,
			});
		}

		return type;
	})();

	mediaTypeRequests.set(src, request);

	try {
		return await request;
	} finally {
		if (mediaTypeRequests.get(src) === request) mediaTypeRequests.delete(src);
	}
}

export function BasicMediaOld({
	src,
	onLoad,
	onLoadedMetadata,
	onError,
	retry = true,
	maxAttempts = 3,
	retryDelayMs = 500,
	headCacheDurationMs = Infinity,
	loadingPlaceholder = DEFAULT_LOADING_IMAGE,
	fallbackImage = DEFAULT_FALLBACK_IMAGE,
	assumeImageOnHeadFailure = true,
	...props
}: BasicMediaProps) {
	const [mediaTypeState, setMediaTypeState] = useState<{
		src: string;
		type: "image" | "video" | null;
	} | null>(null);

	const [attemptState, setAttemptState] = useState<AttemptState>({
		src,
		attempt: 1,
		status: "loading",
	});

	const mediaType =
		mediaTypeState?.src === src
			? mediaTypeState.type
			: (mediaTypeCache.get(src)?.type ?? "image");

	const isMediaTypeResolved =
		mediaTypeState?.src === src || mediaTypeCache.has(src);

	const currentAttemptState =
		attemptState.src === src
			? attemptState
			: {
					src,
					attempt: 1,
					status: "loading" as const,
				};

	const { attempt, status } = currentAttemptState;

	const imageProps = props as ImageProps;

	const currentSrc = attempt > 1 ? addRetryParameter(src, attempt) : src;

	const showLoadingPlaceholder =
		!!loadingPlaceholder && !isMediaTypeResolved && status !== "loaded";

	const placeholderStyle: CSSProperties = showLoadingPlaceholder
		? {
				backgroundColor: "rgba(32, 32, 39, 0.55)",
				backgroundImage: `url("${loadingPlaceholder}")`,
				backgroundPosition: "center",
				backgroundRepeat: "no-repeat",
				backgroundSize: "contain",
			}
		: {};

	// Media type detection.
	useEffect(() => {
		let cancelled = false;

		getMediaType(src, headCacheDurationMs)
			.then((type) => {
				if (cancelled) return;

				setMediaTypeState({
					src,
					type,
				});
			})
			.catch(() => {
				if (cancelled) return;

				setMediaTypeState({
					src,
					type: assumeImageOnHeadFailure ? "image" : null,
				});
			});

		return () => {
			cancelled = true;
		};
	}, [src, headCacheDurationMs, assumeImageOnHeadFailure]);

	// Reset loading state when the source changes.
	useEffect(() => {
		setAttemptState({
			src,
			attempt: 1,
			status: "loading",
		});
	}, [src]);

	// Reset an image attempt if HEAD identifies the source as a video.
	useEffect(() => {
		if (mediaType !== "video") return;

		setAttemptState({
			src,
			attempt: 1,
			status: "loading",
		});
	}, [src, mediaType]);

	// Retry timer.
	useEffect(() => {
		if (status !== "retrying") return;

		const timer = setTimeout(() => {
			setAttemptState((current) => {
				if (
					current.src !== src ||
					current.attempt !== attempt ||
					current.status !== "retrying"
				)
					return current;

				return {
					src,
					attempt: attempt + 1,
					status: "loading",
				};
			});
		}, retryDelayMs * attempt);

		return () => clearTimeout(timer);
	}, [src, attempt, status, retryDelayMs]);

	const handleLoad = (
		event: React.SyntheticEvent<HTMLImageElement | HTMLVideoElement>,
	) => {
		setAttemptState((current) => {
			if (current.src !== src || current.attempt !== attempt) return current;

			return {
				...current,
				status: "loaded",
			};
		});

		onLoad?.(event);
	};

	const handleError = (
		event: React.SyntheticEvent<HTMLImageElement | HTMLVideoElement>,
	) => {
		setAttemptState((current) => {
			if (
				current.src !== src ||
				current.attempt !== attempt ||
				current.status === "failed"
			)
				return current;

			if (!retry || attempt >= Math.max(1, maxAttempts)) {
				return {
					...current,
					status: "failed",
				};
			}

			return {
				...current,
				status: "retrying",
			};
		});

		onError?.(event);
	};

	const renderImage = (
		imageSrc: string,
		style?: CSSProperties,
		handlers = false,
	) => (
		<Image
			{...imageProps}
			src={imageSrc}
			style={{
				...imageProps.style,
				...style,
			}}
			onLoad={handlers ? (handleLoad as ImageProps["onLoad"]) : undefined}
			onError={handlers ? (handleError as ImageProps["onError"]) : undefined}
		/>
	);

	if (mediaType === null) {
		if (loadingPlaceholder) return renderImage(loadingPlaceholder);
		return null;
	}

	if (status === "failed") {
		if (fallbackImage) return renderImage(fallbackImage);
		return null;
	}

	/* eslint-disable @typescript-eslint/no-unused-vars */
	if (mediaType === "video") {
		const {
			fill,
			loader,
			quality,
			priority,
			placeholder,
			blurDataURL,
			unoptimized,
			overrideSrc,
			sizes,
			width,
			height,
			...restVideoProps
		} = imageProps as ImageProps & VideoHTMLAttributes<HTMLVideoElement>;
		/* eslint-enable @typescript-eslint/no-unused-vars */

		return (
			<video
				key={`${src}-${attempt}`}
				src={currentSrc}
				autoPlay
				muted
				loop
				playsInline
				{...(restVideoProps as VideoHTMLAttributes<HTMLVideoElement>)}
				style={{
					...(restVideoProps as VideoHTMLAttributes<HTMLVideoElement>).style,
					...placeholderStyle,
					...(fill
						? {
								position: "absolute",
								width: "100%",
								height: "100%",
								inset: 0,
							}
						: {}),
					opacity: status === "retrying" ? 0 : 1,
					transition: "opacity 120ms ease",
				}}
				onLoadStart={() => {
					setAttemptState((current) => {
						if (current.src !== src || current.attempt !== attempt)
							return current;

						return {
							...current,
							status: "loaded",
						};
					});
				}}
				onLoadedMetadata={onLoadedMetadata}
				onLoadedData={handleLoad}
				onError={handleError}
			/>
		);
	}

	return renderImage(
		currentSrc,
		{
			...placeholderStyle,
			opacity: status === "retrying" ? 0 : 1,
			transition: "opacity 120ms ease",
		},
		true,
	);
}
