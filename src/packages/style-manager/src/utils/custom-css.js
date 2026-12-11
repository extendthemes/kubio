// A block element's own CSS (Advanced → Additional CSS, kept as `kubio.css`: element → rules) and Kubio's global
// Additional CSS follow WordPress's rules for custom CSS: never printed with markup in it (`<tag`, `</tag`, the test
// WordPress uses for blocks' and global styles' CSS); an element's must also balance its braces, so its rules can't leave
// the element's selector. Twin of lib/src/Core/StyleManager/CustomCss.php.

import { mediasById } from '../medias';

export const CUSTOM_CSS_KEY = 'css';

const MARKUP = /<\/?\w+/;

// CSS ending in the start of a tag ( `<`, `</` ): the rest of a `</style` could come from the next styles
// ( WP_REST_Global_Styles_Controller::validate_custom_css )
const PARTIAL_TAG = /<\/?\s*$/;

/**
 * Braces balance and never close more than they opened (comments and strings aside).
 * @param {string} css
 */
export const cssBalanced = ( css ) => {
	let depth = 0;
	for ( let i = 0; i < css.length; i++ ) {
		const c = css[ i ];
		if ( c === '/' && css[ i + 1 ] === '*' ) {
			const end = css.indexOf( '*/', i + 2 );
			if ( end < 0 ) {
				return false;
			}
			i = end + 1;
		} else if ( c === '"' || c === "'" ) {
			for ( i++; i < css.length && css[ i ] !== c; i++ ) {
				if ( css[ i ] === '\\' ) {
					i++;
				}
			}
			if ( i >= css.length ) {
				return false;
			}
		} else if ( c === '{' ) {
			depth++;
		} else if ( c === '}' && --depth < 0 ) {
			return false;
		}
	}
	return depth === 0;
};

/**
 * Why the CSS can't be printed ('markup' | 'braces'), or null when it can.
 * @param {string}  css
 * @param {boolean} scoped
 */
export const customCssProblem = ( css, scoped = true ) => {
	if ( typeof css !== 'string' || ! css.trim() ) {
		return null;
	}
	if ( MARKUP.test( css ) || PARTIAL_TAG.test( css ) ) {
		return 'markup';
	}
	return scoped && ! cssBalanced( css ) ? 'braces' : null;
};

/**
 * `@tablet { … }`, `@mobile { … }` and `@desktop { … }` as Kubio's own media queries ( types.json medias ): tablet and
 * mobile their queries, desktop what is above the tablet's max width. Twin of CustomCss::expandDevices in PHP.
 *
 * @param {string} css the custom CSS
 * @return {string} the CSS with real media queries
 */
export const expandDeviceQueries = ( css ) => {
	const tabletMax =
		mediasById.tablet?.query?.match( /max-width:\s*(\d+)px/ )?.[ 1 ];
	const queries = {
		tablet: mediasById.tablet?.query,
		mobile: mediasById.mobile?.query,
		desktop: tabletMax
			? `@media (min-width: ${ parseInt( tabletMax ) + 1 }px)`
			: null,
	};
	return css.replace( /@(desktop|tablet|mobile)(?=\s*\{)/g, ( match, id ) =>
		queries[ id ] ? queries[ id ] : match
	);
};

/**
 * The CSS to print, or '' when it can't be.
 * @param {string}  css
 * @param {boolean} scoped
 */
export const cleanCustomCss = ( css, scoped = true ) =>
	typeof css === 'string' && css.trim() && ! customCssProblem( css, scoped )
		? expandDeviceQueries( css.trim() )
		: '';
