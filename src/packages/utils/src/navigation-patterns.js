/**
 * The navigations the header designs hold ( Swap navigation: the Kubio Library and the canvas arrows on a header's
 * navigation ): many designs share one navigation, each is offered once, from Adi's "Change navigation" panel
 * ( feature/new-content 36a98e6b8 ).
 */

import { hasKubioThemeSupport } from './theme-supports';

const NAVIGATION = 'kubio/navigation';

/**
 * A header design's navigation, as a template ( [ name, attributes, inner templates ] ).
 *
 * @param {Object} pattern a header design ( its content is a kubio/header template )
 * @return {Array|undefined} the navigation's template
 */
const getPatternNavigation = ( pattern ) =>
	( pattern?.content?.[ 2 ] || [] ).find(
		( child ) => child?.[ 0 ] === NAVIGATION
	);

/**
 * What tells a navigation from another: its template without the style refs, ids and hashes ( every design gets its
 * own ).
 *
 * @param {Object} pattern a header design
 * @return {string|null} the key, null for a design without a navigation
 */
export const getPatternNavigationKey = ( pattern ) => {
	const navigation = getPatternNavigation( pattern );
	return navigation
		? JSON.stringify( navigation ).replace(
				/"(styleRef|id|hash)":"[^"]*"/g,
				''
		  )
		: null;
};

/**
 * The header designs, one for each navigation they hold: first the designs holding only their navigation ( the picture
 * is the navigation's own ), in the library's order, then the navigations only the other designs hold, from the first
 * design holding each. Adi's 11f4cbca7: a navigation used to take the place of the first design holding it, so a free
 * title band holding a PRO navigation drew it ahead of the others. The designs themselves, not copies ( a pattern's
 * content is read lazily ).
 *
 * @param {Object[]} patterns the header designs
 * @return {Object[]} one design for each navigation
 */
export const uniqueNavigationPatterns = ( patterns = [] ) => {
	const isNavigationOnly = ( pattern ) =>
		( pattern.content?.[ 2 ] || [] ).length === 1;

	const byNavigation = new Map();
	[
		...patterns.filter( isNavigationOnly ),
		...patterns.filter( ( pattern ) => ! isNavigationOnly( pattern ) ),
	].forEach( ( pattern ) => {
		const key = getPatternNavigationKey( pattern );
		if ( key && ! byNavigation.has( key ) ) {
			byNavigation.set( key, pattern );
		}
	} );

	return [ ...byNavigation.values() ];
};

/**
 * Whether the theme swaps a header's navigation alone ( add_theme_support( 'kubio_change_navigation' ) ): Swap
 * navigation in its toolbar and its canvas arrows. Without it the navigation's Swap section replaces the whole header.
 *
 * @param {(storeName: string) => Object} select the data registry's select
 * @return {boolean} true on a theme declaring the support
 */
export const isNavigationSwapSupported = ( select ) =>
	hasKubioThemeSupport( select, 'changeNavigation' );
