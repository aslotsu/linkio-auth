import { dev } from '$app/environment';
import { env } from '$env/dynamic/public';

// Origins a `next` target may point at, besides the configured app. Not every
// `*.linkio.ca` host: some of those are third-party hosted.
const linkioOrigins = new Set([
	'https://app.linkio.ca',
	'https://auth.linkio.ca',
	'https://www.linkio.ca',
	'https://linkio.ca'
]);
const localOrigins = new Set([
	'http://localhost:5173',
	'http://localhost:5174',
	'http://127.0.0.1:5173',
	'http://127.0.0.1:5174'
]);

// Used only to tell a relative target from an absolute one.
const relativeBase = new URL('https://relative.invalid');

function hasBackslashOrControl(value: string): boolean {
	for (let i = 0; i < value.length; i++) {
		const code = value.charCodeAt(i);
		if (code === 0x5c || code <= 0x1f || code === 0x7f) return true;
	}
	return false;
}

export function appUrl() {
	return env.PUBLIC_APP_URL || 'https://app.linkio.ca';
}

export function authUrl(origin: string) {
	return env.PUBLIC_AUTH_URL || origin;
}

export function defaultNext() {
	return `${appUrl().replace(/\/$/, '')}/`;
}

/**
 * Validates a redirect target from the request (`?next=`, a form field).
 *
 * Accepted: a path on this site, the configured app, or one of the fixed
 * Linkio origins (localhost only in dev). Everything else returns `fallback`:
 * other sites, non-http schemes, backslashes ("/\\host" is read by browsers as
 * "//host"), control characters, and paths that decode to "//host".
 *
 * The same rules as exo's lib/server/safeRedirect.ts, which has the tests.
 * The previous version accepted "/\\host", every https://*.linkio.ca host, and
 * localhost in production.
 */
export function safeNext(value: string | null | undefined, fallback = defaultNext()) {
	if (!value || hasBackslashOrControl(value)) return fallback;

	let target: URL;
	try {
		target = new URL(value, relativeBase);
	} catch {
		return fallback;
	}
	if (target.protocol !== 'https:' && target.protocol !== 'http:') return fallback;

	if (target.origin === relativeBase.origin) {
		let decodedPath: string;
		try {
			decodedPath = decodeURIComponent(target.pathname);
		} catch {
			return fallback;
		}
		if (decodedPath.startsWith('//') || decodedPath.includes('\\')) return fallback;
		return target.pathname + target.search + target.hash;
	}

	let configuredApp = '';
	try {
		configuredApp = new URL(appUrl()).origin;
	} catch {
		// A malformed PUBLIC_APP_URL must not widen what is accepted.
	}
	const allowed =
		target.origin === configuredApp ||
		linkioOrigins.has(target.origin) ||
		(dev && localOrigins.has(target.origin));
	return allowed ? target.toString() : fallback;
}

export function callbackUrl(origin: string) {
	const url = new URL('/auth/callback', authUrl(origin));
	return url.toString();
}
