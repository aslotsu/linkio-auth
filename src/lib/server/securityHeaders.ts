/**
 * Response headers every page should carry. The same set as the main app
 * (exo's lib/server/securityHeaders.ts, which has the tests).
 *
 * Strict-Transport-Security is left to Vercel: adding `includeSubDomains`
 * would bind every *.linkio.ca host to HTTPS for a year, which should be
 * decided on purpose.
 */
export const SECURITY_HEADERS: Readonly<Record<string, string>> = {
	// The browser must not guess a different content type.
	'X-Content-Type-Options': 'nosniff',
	// Nobody may embed the sign-in pages in a frame (clickjacking).
	'X-Frame-Options': 'DENY',
	// Other sites see only our origin, never the full URL with its `next` value.
	'Referrer-Policy': 'strict-origin-when-cross-origin',
	// These pages use no device APIs.
	'Permissions-Policy': 'camera=(), microphone=(), geolocation=()'
};

/** Adds the headers above unless the response already set its own value. */
export function applySecurityHeaders(response: Response): Response {
	for (const [name, value] of Object.entries(SECURITY_HEADERS)) {
		try {
			if (!response.headers.has(name)) response.headers.set(name, value);
		} catch {
			// Immutable headers: serving the response matters more than decorating it.
			return response;
		}
	}
	return response;
}
