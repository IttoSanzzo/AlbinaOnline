"use client";

import { BasicMediaOld } from "@/components/(Design)/components/BasicMedia";
import { imageSrcTTL } from "@/utils/Cache";
import Image, { ImageProps } from "next/image";

interface ImageWithTTLProps extends Omit<
	ImageProps,
	"onLoad" | "onError" | "onLoadedMetadata"
> {
	ttlMs?: number;
	onLoad?: (
		event: React.SyntheticEvent<HTMLImageElement | HTMLVideoElement>,
	) => void;
	onError?: (
		event: React.SyntheticEvent<HTMLImageElement | HTMLVideoElement>,
	) => void;
	onLoadedMetadata?: (event: React.SyntheticEvent<HTMLVideoElement>) => void;
}
export function ImageWithTTLOld({
	ttlMs = 5 * 60 * 1000,
	src,
	key,
	onLoad,
	onError,
	onLoadedMetadata,
	...rest
}: ImageWithTTLProps) {
	if (typeof src == "string") {
		const finalSrc = imageSrcTTL(src, ttlMs);

		return (
			<BasicMediaOld
				key={`${String(key)}-${finalSrc}`}
				src={finalSrc}
				onLoad={onLoad}
				onError={onError}
				onLoadedMetadata={onLoadedMetadata}
				headCacheDurationMs={ttlMs}
				{...rest}
			/>
		);
	}

	return (
		<Image
			src={src}
			key={key}
			onLoad={onLoad as ImageProps["onLoad"]}
			onError={onError as ImageProps["onError"]}
			{...rest}
		/>
	);
}
