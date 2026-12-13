import {
	CACHE_STORAGE_PREFIX,
	DEFAULT_TTL_MS,
	mediaTypeCache,
	mediaTypeRequests,
} from "./defaults";
import { MediaType, MediaTypeCacheEntry } from "./types";

export function normalizeTTL(ttlMs: number): number {
	if (ttlMs === Infinity) return Infinity;
	if (!Number.isFinite(ttlMs)) return DEFAULT_TTL_MS;
	return Math.max(0, ttlMs);
}

export function getStorageKey(src: string): string {
	return `${CACHE_STORAGE_PREFIX}${src}`;
}

export function isExpired(entry: MediaTypeCacheEntry): boolean {
	return entry.expiresAt !== null && entry.expiresAt <= Date.now();
}

export function getCachedMediaType(src: string): MediaType | null {
	let entry = mediaTypeCache.get(src) ?? null;

	if (!entry) {
		try {
			const raw = localStorage.getItem(getStorageKey(src));

			if (raw) {
				const parsed = JSON.parse(raw) as MediaTypeCacheEntry;

				if (
					parsed.src === src &&
					(parsed.mediaType === "image" || parsed.mediaType === "video") &&
					(parsed.expiresAt === null || typeof parsed.expiresAt === "number")
				) {
					entry = parsed;
				}
			}
		} catch {
			// localStorage may be unavailable or contain invalid data.
		}
	}

	if (!entry) return null;

	if (isExpired(entry)) {
		deleteCachedMediaType(src);
		return null;
	}

	mediaTypeCache.set(src, entry);

	return entry.mediaType;
}

export function cacheMediaType(
	src: string,
	mediaType: MediaType,
	overwrite = false,
): void {
	if (!overwrite && getCachedMediaType(src)) return;

	const entry: MediaTypeCacheEntry = {
		src,
		mediaType,
		expiresAt: Date.now() + DEFAULT_TTL_MS,
	};

	mediaTypeCache.set(src, entry);

	try {
		localStorage.setItem(getStorageKey(src), JSON.stringify(entry));
	} catch {
		// Continue using the in-memory cache if persistence fails.
	}
}

export function deleteCachedMediaType(src: string): void {
	mediaTypeCache.delete(src);

	try {
		localStorage.removeItem(getStorageKey(src));
	} catch {
		// Ignore storage failures.
	}
}

export async function fetchMediaType(src: string): Promise<MediaType> {
	const response = await fetch(src, {
		method: "HEAD",
		cache: "default",
	});

	if (!response.ok)
		throw new Error(`Unable to determine media type: ${response.status}`);

	const contentType = response.headers.get("content-type")?.toLowerCase();

	if (contentType?.startsWith("video/")) return "video";
	if (contentType?.startsWith("image/")) return "image";

	throw new Error("Unsupported media type");
}

export async function resolveMediaType(src: string): Promise<MediaType | null> {
	const cachedType = getCachedMediaType(src);

	if (cachedType) return cachedType;

	let request = mediaTypeRequests.get(src);

	if (!request) {
		request = fetchMediaType(src)
			.then((mediaType) => {
				cacheMediaType(src, mediaType, true);
				return mediaType;
			})
			.finally(() => {
				if (mediaTypeRequests.get(src) === request) {
					mediaTypeRequests.delete(src);
				}
			});

		mediaTypeRequests.set(src, request);
	}

	try {
		return await request;
	} catch {
		return null;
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

export function addRetryParameter(src: string, attempt: number): string {
	return setQueryParameter(
		src,
		"__mediaRetry",
		attempt > 1 ? String(attempt) : null,
	);
}
