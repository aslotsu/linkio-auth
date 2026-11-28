import { redirect, text } from '@sveltejs/kit';
import { safeNext } from '$lib/redirects';

/**
 * Signs the user out.
 *
 * POST only. This used to be a GET, which any page could trigger just by
 * embedding the URL (`<img src="https://auth.linkio.ca/logout">`), signing a
 * visitor out of Linkio without their knowledge. A form POST is covered by
 * SvelteKit's origin check, so only this site's own pages can submit it.
 *
 * To add a sign-out button on this site:
 *   <form method="POST" action="/logout?next=/login"><button>Sign out</button></form>
 */
export const POST = async ({ url, locals }) => {
	const next = safeNext(url.searchParams.get('next'), '/login');
	await locals.supabase.auth.signOut();
	throw redirect(303, next);
};

/** A link or address-bar visit must not sign anyone out. */
export const GET = () =>
	text('Use the Sign out button to sign out.', { status: 405, headers: { Allow: 'POST' } });
