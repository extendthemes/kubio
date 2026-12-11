import { useActiveMedia } from '@kubio/core';
import { wpVersionCompare } from '@kubio/utils';
/**
 * Because wordpress hides this values behind a private selector we use the preview button that shows with a class if it's responsive
 */
const isResponsiveStylesMode = () => {
	//leave true for now as did not find a reactive safe way of watching this changes. The check would be:
	// !! document.querySelector( '.editor-header__settings .editor-preview-dropdown.is-responsive-editing' )
	return true;
};
const useShowGutenbergResponsiveSlotFill = () => {
	// called before the version check, hooks must run on every render
	const activeMedia = useActiveMedia();
	const isBelowWp71 = wpVersionCompare( '7.1', '<' );
	if ( isBelowWp71 ) {
		return false;
	}
	const isDesktop = activeMedia === 'desktop';
	const isResponsiveStyles = isResponsiveStylesMode();
	const showResponsiveInspector =
		! window.isKubioBlockEditor && ! isDesktop && isResponsiveStyles;
	return showResponsiveInspector;
};
export { useShowGutenbergResponsiveSlotFill };
