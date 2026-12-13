import { MediaCacheEntry, MediaCacheResult } from "./types";

export const DEFAULT_TTL_MS = 5 * 60 * 1000;
export const CACHE_STORAGE_PREFIX = "stp-media:";
export const mediaResourceCache = new Map<string, MediaCacheEntry>();
export const mediaResourceRequests = new Map<
	string,
	Promise<MediaCacheResult>
>();

export const DEFAULT_LOADING_IMAGE = `data:image/svg+xml,${encodeURIComponent(`
	<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128">
		<rect width="128" height="128" fill="#202027" fill-opacity=".55"/>
		<rect x="20" y="20" width="88" height="88" rx="12" fill="#303039" fill-opacity=".65"/>
		<circle cx="64" cy="64" r="23" fill="none" stroke="#777783" stroke-width="5" stroke-dasharray="35 15">
			<animateTransform attributeName="transform" type="rotate" from="0 64 64" to="360 64 64" dur="2s" repeatCount="indefinite"/>
		</circle>
	</svg>
`)}`;

export const DEFAULT_FALLBACK_IMAGE = `data:image/svg+xml,${encodeURIComponent(`
	<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128">
		<rect width="128" height="128" fill="#202027"/>
		<rect x="20" y="20" width="88" height="88" rx="12" fill="#303039"/>
		<rect x="35" y="38" width="58" height="45" rx="5" fill="none" stroke="#777783" stroke-width="5"/>
		<circle cx="75" cy="51" r="7" fill="#777783"/>
		<path d="M39 77 L55 60 L67 72 L77 62 L89 77" fill="none" stroke="#777783" stroke-width="5" stroke-linejoin="round"/>
		<path d="M37 96 L91 32" stroke="#d45c62" stroke-width="5" stroke-linecap="round"/>
	</svg>
`)}`;
