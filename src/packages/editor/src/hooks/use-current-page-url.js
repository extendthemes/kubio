import { STORE_KEY } from '@kubio/constants';
import { store as coreStore } from '@wordpress/core-data';
import { useSelect } from '@wordpress/data';

const isAbsolute = ( url ) => /^https?:\/\//i.test( url || '' );

/**
 * The full link of the page being edited, without the trailing slash: the menu links to its sections are built on it
 * ( `${ url }/#anchor` ).
 *
 * The editor's page often holds only a path ( `getPathAndQueryString( link )`, or `/` for the front page ): a link
 * built on it went to the domain's root on a site in a folder ( `/#our-story` on wps…/wp2/…, the user, 2026-12-03 ).
 * So the post's own permalink comes first, then an absolute link the editor has, then the site's home with the path.
 *
 * @return {string} the url, '' while nothing is known
 */
const useCurrentPageURL = () =>
	useSelect( ( select ) => {
		const { getPage, getEntity } = select( STORE_KEY );
		const { getEntityRecord } = select( coreStore );
		const page = getPage() || {};
		const { postType, postId } = page.context || {};

		const permalink =
			postType && postId
				? getEntityRecord( 'postType', postType, postId )?.link
				: null;

		const candidates = [ permalink, page.link, getEntity()?.path ];
		let url = candidates.find( isAbsolute );

		if ( ! url ) {
			const home = (
				getEntityRecord( 'root', '__unstableBase' )?.home || ''
			).replace( /\/$/, '' );
			const path = page.path || getEntity()?.path || '';
			// a path already holding the home's folder ( getPathAndQueryString keeps it ) is joined to the origin only
			const homePath = home.replace( /^https?:\/\/[^/]+/i, '' );
			const origin = home.slice( 0, home.length - homePath.length );
			url =
				homePath && path.startsWith( homePath )
					? origin + path
					: home + ( path.startsWith( '/' ) ? path : `/${ path }` );
		}

		return ( url || '' ).replace( /\/$/, '' );
	}, [] );

export { useCurrentPageURL };
