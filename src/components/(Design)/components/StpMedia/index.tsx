"use client";

import Image, { ImageProps } from "next/image";
import { CSSProperties, VideoHTMLAttributes, useEffect, useState } from "react";
import {
	DEFAULT_FALLBACK_IMAGE,
	DEFAULT_LOADING_IMAGE,
	DEFAULT_TTL_MS,
} from "./defaults";
import {
	AttemptState,
	ResourceState,
	StpMediaCoreProps,
	StpMediaProps,
	StpMediaVideoProps,
} from "./types";
import { addRetryParameter, getMediaResource, normalizeTTL } from "./utils";

export function StpMedia({
	src,
	onLoad,
	onError,
	onLoadedMetadata,
	...props
}: StpMediaProps) {
	if (typeof src !== "string") {
		return (
			<Image
				{...(props as ImageProps)}
				src={src}
				onLoad={onLoad as ImageProps["onLoad"]}
				onError={onError as ImageProps["onError"]}
			/>
		);
	}

	return (
		<StpMediaCore
			{...(props as StpMediaCoreProps)}
			src={src}
			onLoad={onLoad}
			onError={onError}
			onLoadedMetadata={onLoadedMetadata}
		/>
	);
}

function StpMediaCore({
	src,
	onLoad,
	onLoadedMetadata,
	onError,
	retry = true,
	maxAttempts = 3,
	retryDelayMs = 100,
	ttlMs = DEFAULT_TTL_MS,
	loadingPlaceholder = DEFAULT_LOADING_IMAGE,
	fallbackImage = DEFAULT_FALLBACK_IMAGE,
	assumeImageOnHeadFailure = true,
	...props
}: StpMediaCoreProps) {
	const normalizedTTL = normalizeTTL(ttlMs);

	const [resourceState, setResourceState] = useState<ResourceState | null>(
		null,
	);

	const [attemptState, setAttemptState] = useState<AttemptState>({
		src,
		ttlMs: normalizedTTL,
		attempt: 1,
		status: "loading",
	});

	const currentResource =
		resourceState?.src === src && resourceState.ttlMs === normalizedTTL
			? resourceState.resource
			: null;

	const currentAttemptState =
		attemptState.src === src && attemptState.ttlMs === normalizedTTL
			? attemptState
			: {
					src,
					ttlMs: normalizedTTL,
					attempt: 1,
					status: "loading" as const,
				};

	const { attempt, status } = currentAttemptState;

	const mediaType = currentResource
		? (currentResource.mediaType ?? (assumeImageOnHeadFailure ? "image" : null))
		: null;

	const imageProps = props as ImageProps;

	const currentSrc = currentResource
		? addRetryParameter(currentResource.src, attempt)
		: "";

	const showLoadingPlaceholder =
		!!loadingPlaceholder && status !== "loaded" && status !== "failed";

	const placeholderStyle: CSSProperties = showLoadingPlaceholder
		? {
				backgroundColor: "rgba(32, 32, 39, 0.55)",
				backgroundImage: `url("${loadingPlaceholder}")`,
				backgroundPosition: "center",
				backgroundRepeat: "no-repeat",
				backgroundSize: "contain",
			}
		: {};

	// Resolve the resource and its media type.
	useEffect(() => {
		let cancelled = false;

		getMediaResource(src, normalizedTTL).then((resource) => {
			if (cancelled) return;

			setResourceState({
				src,
				ttlMs: normalizedTTL,
				resource,
			});
		});

		return () => {
			cancelled = true;
		};
	}, [src, normalizedTTL]);

	// Reset attempts when the resource changes.
	useEffect(() => {
		setAttemptState({
			src,
			ttlMs: normalizedTTL,
			attempt: 1,
			status: "loading",
		});
	}, [src, normalizedTTL]);

	// Retry timer.
	useEffect(() => {
		if (status !== "retrying") return;

		const timer = setTimeout(() => {
			setAttemptState((current) => {
				if (
					current.src !== src ||
					current.ttlMs !== normalizedTTL ||
					current.attempt !== attempt ||
					current.status !== "retrying"
				)
					return current;

				return {
					...current,
					attempt: attempt + 1,
					status: "loading",
				};
			});
		}, retryDelayMs * attempt);

		return () => clearTimeout(timer);
	}, [src, normalizedTTL, attempt, status, retryDelayMs]);

	const handleLoad = (
		event: React.SyntheticEvent<HTMLImageElement | HTMLVideoElement>,
	) => {
		setAttemptState((current) => {
			if (
				current.src !== src ||
				current.ttlMs !== normalizedTTL ||
				current.attempt !== attempt
			)
				return current;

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
				current.ttlMs !== normalizedTTL ||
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
		<StpMediaImage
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
		} = imageProps;

		return (
			<StpMediaVideo
				key={`${currentSrc}-${attempt}`}
				src={currentSrc}
				{...(restVideoProps as VideoHTMLAttributes<HTMLVideoElement>)}
				fill={fill}
				style={{
					...(restVideoProps as VideoHTMLAttributes<HTMLVideoElement>).style,
					...placeholderStyle,
					opacity: status === "retrying" ? 0 : 1,
					transition: "opacity 120ms ease",
				}}
				onLoadStart={() => {
					setAttemptState((current) => {
						if (
							current.src !== src ||
							current.ttlMs !== normalizedTTL ||
							current.attempt !== attempt
						)
							return current;

						return {
							...current,
							status: "started",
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

function StpMediaImage({ src, style, ...props }: ImageProps) {
	return (
		<Image
			{...props}
			src={src}
			unoptimized={
				typeof src === "string" && src.startsWith("data:")
					? true
					: props.unoptimized
			}
			style={style}
		/>
	);
}

function StpMediaVideo({ fill, style, ...props }: StpMediaVideoProps) {
	return (
		<video
			autoPlay
			muted
			loop
			playsInline
			{...props}
			style={{
				...style,
				...(fill
					? {
							position: "absolute",
							width: "100%",
							height: "100%",
							inset: 0,
						}
					: {}),
			}}
		/>
	);
}
