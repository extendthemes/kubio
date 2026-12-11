import _ from 'lodash';
import { useCallback, useEffect, useState } from '@wordpress/element';
import fallbackGoogleFonts from './google-fonts';
import apiFetch from '@wordpress/api-fetch';
import { wpVersionCompare } from '@kubio/utils';

const isLessThan71 = wpVersionCompare( '7.1', '<' );

// the WordPress Google Fonts collection ( WP 7.1+ ) is big ( every family with all its font faces, ~2.7 MB ): it is
// fetched the first time a font list or the font weights are needed ( a font picker, a typography control ), not on
// the editor load. Until then, and below WP 7.1, the bundled list is used.
let savedGoogleFonts = fallbackGoogleFonts;
let googleFontsRequest = null;
const listeners = new Set();

const requestGoogleFonts = () => {
	if ( googleFontsRequest || isLessThan71 ) {
		return;
	}

	// the collection reduced on the server to the family, the category and the variants ( lib/api/google-fonts.php )
	googleFontsRequest = apiFetch( {
		path: `/kubio/v1/google-fonts`,
		method: 'GET',
	} )
		.then( ( data ) => withBundledGoogleFonts( data?.fonts ) )
		.catch( ( e ) => {
			// eslint-disable-next-line no-console
			console.error( e );
			return fallbackGoogleFonts;
		} )
		.then( ( fonts ) => {
			savedGoogleFonts = fonts;
			listeners.forEach( ( listener ) => listener( fonts ) );
		} );
};

const useGoogleFonts = () => {
	const [ googleFonts, setGoogleFonts ] = useState( savedGoogleFonts );

	// every mounted user gets the collection when it arrives
	useEffect( () => {
		listeners.add( setGoogleFonts );
		if ( googleFonts !== savedGoogleFonts ) {
			setGoogleFonts( savedGoogleFonts );
		}
		return () => listeners.delete( setGoogleFonts );
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [] );

	return {
		googleFonts,
		requestGoogleFonts: useCallback( requestGoogleFonts, [] ),
	};
};

/**
 * The server list, with the bundled fonts it does not have ( older families kept for the sites that use them ), sorted.
 *
 * @param {Array} fonts The fonts of the server: { family, category, variants }
 * @return {Array} The fonts
 */
function withBundledGoogleFonts( fonts ) {
	const serverFonts = ( Array.isArray( fonts ) ? fonts : [] ).filter(
		( font ) =>
			! _.isEmpty( font?.family ) &&
			! _.isEmpty( font?.category ) &&
			Array.isArray( font?.variants ) &&
			! _.isEmpty( font.variants )
	);

	if ( _.isEmpty( serverFonts ) ) {
		return fallbackGoogleFonts;
	}

	const serverFamilies = new Set(
		serverFonts.map( ( font ) => font.family )
	);
	const bundledOnly = fallbackGoogleFonts.filter(
		( font ) => ! serverFamilies.has( font.family )
	);

	return _.sortBy( serverFonts.concat( bundledOnly ), [ 'family' ] );
}

export { useGoogleFonts };
