import Image, { ImageProps } from "next/image";
import { VideoHTMLAttributes } from "react";

export type MediaType = "image" | "video";

export type MediaResource = {
	src: string;
	expiresAt: number | null;
	mediaType: MediaType | null;
};

export type MediaCacheEntry = {
	src: string;
	ttlMs: number;
	expiresAt: number | null;
	mediaType?: MediaType;
};

export type MediaCacheResult = MediaResource;

export type StpMediaOptions = {
	retry?: boolean;
	maxAttempts?: number;
	retryDelayMs?: number;
	ttlMs?: number;
	loadingPlaceholder?: string | false;
	fallbackImage?: string | false;
	assumeImageOnHeadFailure?: boolean;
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
	refreshId: number;
	attempt: number;
	status: "loading" | "started" | "loaded" | "retrying" | "failed";
};

export type ResourceState = {
	src: string;
	ttlMs: number;
	resource: MediaResource;
};

export type StpMediaVideoProps = VideoHTMLAttributes<HTMLVideoElement> & {
	fill?: boolean;
};
