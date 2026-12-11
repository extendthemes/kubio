import { useEffect } from '@wordpress/element';
import _ from 'lodash';
import { typographyPresets as onboardingTypographyPresets } from '../../../ai/components/black-wizard-onboarding/wizard/components/typography/config';
import { typographyPresets } from './config';

/**
 * The fonts of the typography presets previews ( the Quick styles "AaBb" tiles, the AI onboarding ones and the
 * Typography Presets list with the families names ): only the letters they show are downloaded ( Google Fonts
 * `text` ), a few KB a font.
 *
 * Each family is in one stylesheet only: two subsets of the same font ( same family and weight ) replace each other
 * and the letters missing from the last one fall back to the system font.
 */

const LINK_ID_PREFIX = 'kubio-typography-presets-fonts';

// the tiles text, see typography-item.js
const TILES_TEXT = 'AaBb';

// the heading and the text family of a preset, the ones its preview shows
const getPresetFamilies = ( preset ) =>
	[ _.get( preset, 'h1.family' ), _.get( preset, 'p.family' ) ].filter(
		Boolean
	);

const PRESETS_FAMILIES = _.uniq(
	[ ...onboardingTypographyPresets, ...typographyPresets ].flatMap(
		getPresetFamilies
	)
);

const loadedFamilies = new Set();
let linksCount = 0;

const getText = ( families ) =>
	_.uniq( ( TILES_TEXT + families.join( '' ) ).replace( /\s/g, '' ) )
		.sort()
		.join( '' );

/**
 * Loads the preview letters of the families not loaded yet ( one stylesheet for all of them ), then downloads the
 * font files: a browser downloads them only when a text uses them, the previews would show the system font first.
 *
 * @param {string[]} families The font families
 */
const loadPresetFonts = ( families ) => {
	const missing = _.uniq( families ).filter(
		( family ) => family && ! loadedFamilies.has( family )
	);
	if ( ! missing.length ) {
		return;
	}
	missing.forEach( ( family ) => loadedFamilies.add( family ) );

	const text = getText( missing );
	const family = missing
		.map( ( name ) => encodeURIComponent( name ).replace( /%20/g, '+' ) )
		.join( '|' );

	const link = document.createElement( 'link' );
	link.id = `${ LINK_ID_PREFIX }-${ linksCount++ }`;
	link.rel = 'stylesheet';
	link.href = `https://fonts.googleapis.com/css?family=${ family }&text=${ encodeURIComponent(
		text
	) }&display=swap`;
	link.onload = () => {
		missing.forEach( ( name ) => {
			document.fonts?.load( `1em "${ name }"`, text ).catch( _.noop );
		} );
	};
	document.head.appendChild( link );
};

/**
 * The fonts of every preset, when the browser is idle ( the editor calls it once it opens, so the Design panel
 * previews show their fonts right away ).
 */
const preloadPresetFonts = () => {
	const load = () => loadPresetFonts( PRESETS_FAMILIES );
	if ( window.requestIdleCallback ) {
		window.requestIdleCallback( load, { timeout: 5000 } );
	} else {
		setTimeout( load, 2000 );
	}
};

/**
 * The fonts of these presets ( the presets are already loaded by preloadPresetFonts, a custom one, e.g. the fonts
 * of the site, gets a small stylesheet of its own ).
 *
 * @param {Object[]} presets The typography presets
 */
const usePresetFonts = ( presets ) => {
	const families = _.uniq( presets.flatMap( getPresetFamilies ) );
	const key = families.join( '|' );
	useEffect( () => {
		loadPresetFonts( families );
	}, [ key ] ); // eslint-disable-line react-hooks/exhaustive-deps
};

export { preloadPresetFonts, usePresetFonts };
