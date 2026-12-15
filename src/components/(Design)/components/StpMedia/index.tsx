"use client";

import Image, { ImageProps } from "next/image";
import {
	CSSProperties,
	VideoHTMLAttributes,
	useEffect,
	useRef,
	useState,
} from "react";
import {
	DEFAULT_FALLBACK_IMAGE,
	DEFAULT_LOADING_IMAGE,
	DEFAULT_TTL_MS,
} from "./defaults";
import {
	AttemptState,
	MediaType,
	StpMediaCoreProps,
	StpMediaProps,
	StpMediaVideoProps,
} from "./types";
import {
	addRetryParameter,
	cacheMediaType,
	getCachedMediaType,
	normalizeTTL,
	resolveMediaType,
} from "./utils";

export function StpMedia({
	src,
	mediaType,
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
			mediaType={mediaType}
			onLoad={onLoad}
			onError={onError}
			onLoadedMetadata={onLoadedMetadata}
		/>
	);
}

function StpMediaCore({
	src,
	mediaType: defaultMediaType,
	onLoad,
	onLoadedMetadata,
	onError,
	retry = true,
	maxAttempts = 3,
	retryDelayMs = 100,
	ttlMs = DEFAULT_TTL_MS,
	loadingPlaceholder = DEFAULT_LOADING_IMAGE,
	fallbackImage = DEFAULT_FALLBACK_IMAGE,
	...props
}: StpMediaCoreProps) {
	const normalizedTTL = normalizeTTL(ttlMs);

	const [resolvedType, setResolvedType] = useState<{
		src: string;
		type: MediaType;
	} | null>(null);

	const [attemptState, setAttemptState] = useState<AttemptState>({
		src,
		ttlMs: normalizedTTL,
		attempt: 1,
		status: "loading",
	});

	const checkingAttemptRef = useRef<string | null>(null);

	const currentMediaType =
		defaultMediaType ??
		(resolvedType?.src === src ? resolvedType.type : "image");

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

	const imageProps = props as ImageProps;

	const currentSrc = addRetryParameter(src, attempt);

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

	// Check the cached media type without delaying the initial image render.
	useEffect(() => {
		if (defaultMediaType) return;

		const cachedType = getCachedMediaType(src);

		if (cachedType) {
			setResolvedType({
				src,
				type: cachedType,
			});
		}
	}, [src, defaultMediaType]);

	// Reset attempts when the resource changes.
	useEffect(() => {
		setAttemptState({
			src,
			ttlMs: normalizedTTL,
			attempt: 1,
			status: "loading",
		});

		checkingAttemptRef.current = null;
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

	const retryOrFail = () => {
		setAttemptState((current) => {
			if (
				current.src !== src ||
				current.ttlMs !== normalizedTTL ||
				current.attempt !== attempt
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
	};

	const handleLoad = (
		event: React.SyntheticEvent<HTMLImageElement | HTMLVideoElement>,
	) => {
		if (!defaultMediaType && currentMediaType === "image") {
			cacheMediaType(src, "image");
		}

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

	const handleError = async (
		event: React.SyntheticEvent<HTMLImageElement | HTMLVideoElement>,
	) => {
		onError?.(event);

		if (status === "failed" || status === "retrying" || status === "checking")
			return;

		// An explicit type, or a known video, does not need type detection.
		if (defaultMediaType || currentMediaType === "video") {
			retryOrFail();
			return;
		}

		const attemptKey = `${src}:${normalizedTTL}:${attempt}`;

		if (checkingAttemptRef.current === attemptKey) return;

		checkingAttemptRef.current = attemptKey;

		setAttemptState((current) => {
			if (
				current.src !== src ||
				current.ttlMs !== normalizedTTL ||
				current.attempt !== attempt ||
				current.status === "failed"
			)
				return current;

			return {
				...current,
				status: "checking",
			};
		});

		const detectedType = await resolveMediaType(src);

		if (checkingAttemptRef.current !== attemptKey) return;

		checkingAttemptRef.current = null;

		if (detectedType === "video") {
			setResolvedType({
				src,
				type: "video",
			});

			setAttemptState({
				src,
				ttlMs: normalizedTTL,
				attempt: 1,
				status: "loading",
			});

			return;
		}

		if (detectedType === "image") {
			setResolvedType({
				src,
				type: "image",
			});
		}

		retryOrFail();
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

	if (status === "failed") {
		if (fallbackImage) return renderImage(fallbackImage);
		return null;
	}

	if (currentMediaType === "video") {
		const { fill, ...restImageProps } = imageProps;

		const restVideoProps = Object.fromEntries(
			Object.entries(restImageProps).filter(
				([key]) =>
					![
						"loader",
						"quality",
						"priority",
						"placeholder",
						"blurDataURL",
						"unoptimized",
						"overrideSrc",
						"sizes",
						"width",
						"height",
					].includes(key),
			),
		) as VideoHTMLAttributes<HTMLVideoElement>;

		return (
			<StpMediaVideo
				key={`${currentSrc}-${attempt}`}
				src={currentSrc}
				{...restVideoProps}
				fill={fill}
				style={{
					...restVideoProps.style,
					...placeholderStyle,
					opacity:
						status === "retrying" || status === "checking"
							? 0
							: restVideoProps.style?.opacity,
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
			opacity: status === "retrying" || status === "checking" ? 0 : 1,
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
