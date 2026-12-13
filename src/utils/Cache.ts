export function getCacheMode(): "no-cache" | "force-cache" {
	return process.env.NODE_ENV === "development" ? "no-cache" : "force-cache";
}

export function imageSrcTTLInfo(src: string, ttlMs = 5 * 60 * 1000) {
	const now = Date.now();

	let hash = 0;
	for (let i = 0; i < src.length; i++)
		hash = (hash * 31 + src.charCodeAt(i)) >>> 0;

	const offset = hash % ttlMs;
	const expiresAt = (Math.floor((now - offset) / ttlMs) + 1) * ttlMs + offset;

	const separator = src.includes("?") ? "&" : "?";

	return {
		src: `${src}${separator}nextTTL=${expiresAt}`,
		expiresAt,
	};
}

export function imageSrcTTL(src: string, ttlMs = 5 * 60 * 1000) {
	return imageSrcTTLInfo(src, ttlMs).src;
}
