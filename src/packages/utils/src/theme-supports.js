import { useSelect } from '@wordpress/data';

// the editor setting kubioThemeSupports ( lib/kubio-editor.php )
const getKubioThemeSupports = ( select ) =>
	select( 'kubio/edit-site' )?.getSettings?.()?.kubioThemeSupports ??
	select( 'core/block-editor' )?.getSettings?.()?.kubioThemeSupports ??
	// the default editor passes only the core keys on to core/block-editor
	select( 'core/editor' )?.getEditorSettings?.()?.kubioThemeSupports;

/**
 * The Kubio features a theme turns on with add_theme_support( 'kubio_<name>' ), as the editor setting
 * kubioThemeSupports ( lib/kubio-editor.php ):
 * - surfaceColors ( kubio_surface_colors ): the Backgrounds rows in Color scheme and in the color pickers
 * - changeNavigation ( kubio_change_navigation ): a header's navigation swapped alone ( Swap navigation, its canvas
 *   arrows ); without it the navigation's Swap section replaces the whole header
 * - snippetRemoteLabel ( kubio_snippet_remote_label ): the Kubio Library's section cards named by their own title, not
 *   "<category> #<n>": true for every section, or a list of section categories and / or 'navigation' ( the navigation
 *   picker ) ( usesSnippetRemoteLabel )
 *
 * @param {(storeName: string) => Object} select the data registry's select
 * @param {string}                        name   the feature, e.g. 'surfaceColors'
 * @return {boolean} true on a theme declaring the support
 */
export const hasKubioThemeSupport = ( select, name ) =>
	!! getKubioThemeSupports( select )?.[ name ];

/**
 * The value a theme gave a Kubio feature ( true, or the list some take, e.g. snippetRemoteLabel's categories ).
 *
 * @param {(storeName: string) => Object} select the data registry's select
 * @param {string}                        name   the feature, e.g. 'snippetRemoteLabel'
 * @return {boolean|string[]} false on a theme that doesn't declare it
 */
export const getKubioThemeSupport = ( select, name ) =>
	getKubioThemeSupports( select )?.[ name ] ?? false;

/**
 * Whether a section shows its own title in the Kubio Library ( kubio_snippet_remote_label ), not "<category> #<n>".
 * Cobalt: add_theme_support( 'kubio_snippet_remote_label', array( 'navigation' ) ), only while picking a navigation.
 *
 * @param {boolean|string[]} support                   getKubioThemeSupport( select, 'snippetRemoteLabel' )
 * @param {string}           category                  the section's category, e.g. 'kubio-header/inner-headers'
 * @param {Object}           [options]
 * @param {boolean}          [options.navigationsOnly] the Library opened to pick a navigation ( Swap navigation )
 * @return {boolean} true when the theme names every section by its title, lists this category ( its full name or the
 *                   part after the slash ), or lists 'navigation' and the Library picks a navigation
 */
export const usesSnippetRemoteLabel = (
	support,
	category,
	{ navigationsOnly = false } = {}
) => {
	if ( support === true ) {
		return true;
	}
	if ( ! Array.isArray( support ) ) {
		return false;
	}
	if ( navigationsOnly && support.includes( 'navigation' ) ) {
		return true;
	}
	if ( ! category ) {
		return false;
	}
	const short = category.split( '/' ).pop();
	return support.includes( category ) || support.includes( short );
};

/**
 * The hook form of hasKubioThemeSupport.
 *
 * @param {string} name the feature, e.g. 'surfaceColors'
 * @return {boolean} true on a theme declaring the support
 */
export const useKubioThemeSupport = ( name ) =>
	useSelect( ( select ) => hasKubioThemeSupport( select, name ), [ name ] );
