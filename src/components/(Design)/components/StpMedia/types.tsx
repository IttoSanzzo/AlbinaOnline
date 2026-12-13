import { ImageProps } from "next/image";
import { VideoHTMLAttributes } from "react";

export type MediaType = "image" | "video";

export type MediaTypeCacheEntry = {
	src: string;
	mediaType: MediaType;
	expiresAt: number | null;
};

export type StpMediaOptions = {
	mediaType?: MediaType;
	retry?: boolean;
	maxAttempts?: number;
	retryDelayMs?: number;
	ttlMs?: number;
	loadingPlaceholder?: string | false;
	fallbackImage?: string | false;
};

export type StpMediaCallbacks = {
	onLoad?: (
		event: React.SyntheticEvent<HTMLImageElement | HTMLVideoElement>,
	) => void;
	onLoadedMetadata?: (event: React.SyntheticEvent<HTMLVideoElement>) => void;
	onError?: (
		event: React.SyntheticEvent<HTMLImageElement | HTMLVideoElement>,
	) => void;
};

export type StpMediaProps = StpMediaOptions &
	StpMediaCallbacks & {
		src: ImageProps["src"];
	} & (
		| Omit<ImageProps, "src" | "onLoad" | "onError" | "onLoadedMetadata">
		| Omit<
				VideoHTMLAttributes<HTMLVideoElement>,
				"src" | "onLoad" | "onError" | "onLoadedMetadata"
		  >
	);

export type StpMediaCoreProps = StpMediaOptions &
	StpMediaCallbacks & {
		src: string;
	} & (
		| Omit<ImageProps, "src" | "onLoad" | "onError" | "onLoadedMetadata">
		| Omit<
				VideoHTMLAttributes<HTMLVideoElement>,
				"src" | "onLoad" | "onError" | "onLoadedMetadata"
		  >
	);

export type AttemptState = {
	src: string;
	ttlMs: number;
	attempt: number;
	status: "loading" | "started" | "checking" | "loaded" | "retrying" | "failed";
};

export type StpMediaVideoProps = VideoHTMLAttributes<HTMLVideoElement> & {
	fill?: boolean;
};
