import {
	CACHE_STORAGE_PREFIX,
	DEFAULT_TTL_MS,
	mediaResourceCache,
	mediaResourceRequests,
} from "./defaults";
import { MediaCacheEntry, MediaResource, MediaType } from "./types";

export function normalizeTTL(ttlMs: number): number {
	if (ttlMs === Infinity) return Infinity;
	if (!Number.isFinite(ttlMs)) return DEFAULT_TTL_MS;
	return Math.max(0, ttlMs);
}

export function getTTLKey(ttlMs: number): number {
	return ttlMs === Infinity ? -1 : ttlMs;
}

export function getCacheKey(src: string, ttlMs: number): string {
	return JSON.stringify([src, getTTLKey(ttlMs)]);
}

export function getStorageKey(cacheKey: string): string {
	return `${CACHE_STORAGE_PREFIX}${cacheKey}`;
}

export function isExpired(entry: MediaCacheEntry): boolean {
	return entry.expiresAt !== null && entry.expiresAt <= Date.now();
}

export function readMediaCache(
	cacheKey: string,
	src: string,
	ttlMs: number,
): MediaCacheEntry | null {
	if (ttlMs === 0) return null;

	let entry: MediaCacheEntry | null = null;

	try {
		const raw = localStorage.getItem(getStorageKey(cacheKey));

		if (raw) {
			const parsed = JSON.parse(raw) as MediaCacheEntry;

			if (
				parsed.src === src &&
				parsed.ttlMs === getTTLKey(ttlMs) &&
				(parsed.expiresAt === null || typeof parsed.expiresAt === "number") &&
				(!parsed.mediaType ||
					parsed.mediaType === "image" ||
					parsed.mediaType === "video")
			) {
				entry = parsed;
			}
		}
	} catch {
		// localStorage may be unavailable or contain invalid data.
	}

	entry ??= mediaResourceCache.get(cacheKey) ?? null;

	if (!entry) return null;

	if (isExpired(entry)) {
		deleteMediaCache(cacheKey);
		return null;
	}

	mediaResourceCache.set(cacheKey, entry);

	return entry;
}

export function writeMediaCache(
	cacheKey: string,
	entry: MediaCacheEntry,
): void {
	if (entry.ttlMs === 0) return;

	mediaResourceCache.set(cacheKey, entry);

	try {
		localStorage.setItem(getStorageKey(cacheKey), JSON.stringify(entry));
	} catch {
		// Continue using the in-memory cache if persistence fails.
	}
}

export function deleteMediaCache(cacheKey: string): void {
	mediaResourceCache.delete(cacheKey);

	try {
		localStorage.removeItem(getStorageKey(cacheKey));
	} catch {
		// Ignore storage failures.
	}
}

export function setQueryParameter(
	src: string,
	name: string,
	value: string | null,
): string {
	const hashIndex = src.indexOf("#");
	const hash = hashIndex >= 0 ? src.slice(hashIndex) : "";
	const base = hashIndex >= 0 ? src.slice(0, hashIndex) : src;

	const queryIndex = base.indexOf("?");
	const pathname = queryIndex >= 0 ? base.slice(0, queryIndex) : base;
	const query = queryIndex >= 0 ? base.slice(queryIndex + 1) : "";

	const parameters = query
		.split("&")
		.filter(Boolean)
		.filter((parameter) => parameter.split("=")[0] !== name);

	if (value !== null) parameters.push(`${name}=${encodeURIComponent(value)}`);

	return `${pathname}${parameters.length ? `?${parameters.join("&")}` : ""}${hash}`;
}

function getVersionedSrc(src: string, expiresAt: number | null): string {
	return setQueryParameter(
		src,
		"nextTTL",
		expiresAt === null ? null : String(expiresAt),
	);
}

export async function fetchMediaType(src: string): Promise<MediaType> {
	const response = await fetch(src, {
		method: "HEAD",
		cache: "no-store",
	});

	if (!response.ok)
		throw new Error(`Unable to determine media type: ${response.status}`);

	const contentType = response.headers.get("content-type")?.toLowerCase();

	if (contentType?.startsWith("video/")) return "video";
	if (contentType?.startsWith("image/")) return "image";

	throw new Error("Unsupported media type");
}

export async function getMediaResource(
	src: string,
	ttlMs: number,
): Promise<MediaResource> {
	const cacheKey = getCacheKey(src, ttlMs);

	let entry = readMediaCache(cacheKey, src, ttlMs);

	if (entry?.mediaType) {
		return {
			src: getVersionedSrc(src, entry.expiresAt),
			expiresAt: entry.expiresAt,
			mediaType: entry.mediaType,
		};
	}

	const existingRequest = mediaResourceRequests.get(cacheKey);

	if (existingRequest) return existingRequest;

	if (!entry) {
		entry = {
			src,
			ttlMs: getTTLKey(ttlMs),
			expiresAt: ttlMs === Infinity ? null : Date.now() + ttlMs,
		};

		writeMediaCache(cacheKey, entry);
	}

	const request = (async (): Promise<MediaResource> => {
		try {
			const mediaType = await fetchMediaType(src);

			entry = {
				...entry!,
				mediaType,
			};

			writeMediaCache(cacheKey, entry);

			return {
				src: getVersionedSrc(src, entry.expiresAt),
				expiresAt: entry.expiresAt,
				mediaType,
			};
		} catch {
			return {
				src: getVersionedSrc(src, entry!.expiresAt),
				expiresAt: entry!.expiresAt,
				mediaType: null,
			};
		}
	})();

	mediaResourceRequests.set(cacheKey, request);

	try {
		return await request;
	} finally {
		if (mediaResourceRequests.get(cacheKey) === request)
			mediaResourceRequests.delete(cacheKey);
	}
}

export function addRetryParameter(src: string, attempt: number): string {
	return setQueryParameter(
		src,
		"__mediaRetry",
		attempt > 1 ? String(attempt) : null,
	);
}
