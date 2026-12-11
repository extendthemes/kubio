import { queueCall } from '@kubio/utils';
import { useCallback, useMemo } from '@wordpress/element';
import { castArray, find, flatten, indexOf, uniq } from 'lodash';
import isEqual from 'react-fast-compare';
import useGlobalDataEntity from './use-global-data-entity';
import { useCustomFonts } from './use-custom-fonts';
import { useGoogleFonts } from './use-google-fonts';
import { applyFilters } from '@wordpress/hooks';

const NO_EXTRA_FONTS = [];

// a font's variants ( "regular", "700italic"… ) as weights
const parseFontVariants = ( variants ) => {
	const weights = variants.map( ( item ) => {
		item = item.replace( 'regular', 400 );
		item = item.replace( /([0-9]+)italic/, '$1' );
		item = item.replace( 'italic', 400 );

		return parseInt( item );
	} );

	return uniq( weights );
};

// the site's fonts: Google Fonts and the custom fonts
const useGlobalDataFontsBase = () => {
	const { getPathValue, setPathValue } = useGlobalDataEntity();
	const { googleFonts, requestGoogleFonts } = useGoogleFonts();
	const { customFonts } = useCustomFonts();

	const getSiteFonts = () => {
		getPathValue( 'fonts' );
	};
	const setSiteFonts = useCallback(
		( value ) => {
			setPathValue( 'fonts', value );
		},
		[ setPathValue ]
	);

	const getGoogleFonts = () => getPathValue( 'fonts.google', [] );

	const addGoogleFont = useCallback(
		( fonts ) => {
			const currentFonts = getPathValue( 'fonts.google', [] );

			const newFonts = castArray( fonts );
			const nextFonts = [ ...currentFonts ];

			newFonts.forEach( ( nextFont ) => {
				if ( ! find( nextFonts, { family: nextFont.family } ) ) {
					nextFonts.push( nextFont );
				} else {
					const existingFont = find( nextFonts, {
						family: nextFont.family,
					} );
					const nextVariants = existingFont.variants;

					nextFont.variants.forEach( ( variant ) => {
						if (
							! nextVariants.includes( variant ) &&
							! nextVariants.includes( variant.toString() )
						) {
							nextVariants.push( variant );
						}
					} );

					nextFonts[ indexOf( nextFonts, existingFont ) ] = {
						...existingFont,
						variants: nextVariants,
					};
				}
			} );

			if ( ! isEqual( currentFonts, nextFonts ) ) {
				setPathValue( 'fonts.google', nextFonts );
			}
		},
		[ setPathValue, getGoogleFonts ]
	);

	const onFontsLoadedQueueResolver = useCallback(
		( queue ) => {
			const nextFonts = flatten( flatten( queue ) );
			const normalized = nextFonts.reduce(
				( acc, font ) => ( {
					...acc,
					[ font.family ]: [
						...( acc[ font.family ] || [] ),
						...font.variants,
					],
				} ),
				{}
			);
			addGoogleFont(
				Object.keys( normalized ).map( ( family ) => ( {
					family,
					variants: uniq( normalized[ family ] ).map(
						( value ) => parseInt( value ) || 400
					),
				} ) )
			);
		},
		[ addGoogleFont ]
	);

	// we use memo instead of useCallback to have stable reference
	const onFontsLoaded = useMemo(
		() => queueCall( onFontsLoadedQueueResolver, 300 ),
		[ onFontsLoadedQueueResolver ]
	);

	// the fonts of other font providers: none here
	const getExtraFonts = useCallback( () => NO_EXTRA_FONTS, [] );

	// the font lists and the weights need the full Google Fonts collection: asking for them fetches it ( once )
	const getAvailableGoogleFonts = useCallback( () => {
		requestGoogleFonts();
		return googleFonts.map( ( item ) => ( {
			...item,
			fontType: 'google',
		} ) );
	}, [ googleFonts, requestGoogleFonts ] );

	const getFontWeights = ( family ) => {
		const allVariants = [ 100, 200, 300, 400, 500, 600, 700, 800, 900 ];

		if ( ! family ) {
			return allVariants;
		}

		const customFont = find( customFonts, { family } );

		if ( customFont ) {
			return parseFontVariants( customFont.variants );
		}

		requestGoogleFonts();
		const googleFont = find( googleFonts, { family } );

		if ( googleFont ) {
			return parseFontVariants( googleFont.variants );
		}

		return allVariants;
	};

	return {
		// general
		getFontWeights,
		// google
		getSiteFonts,
		setSiteFonts,
		getGoogleFonts,
		addGoogleFont,
		getAvailableGoogleFonts,
		//custom fonts
		customFonts,

		// other font providers
		getExtraFonts,
		//
		onFontsLoaded,
	};
};

/**
 * The site's fonts. The kubio.globalData.useGlobalDataFonts filter can give another hook built on the base one ( it
 * gets useGlobalDataFontsBase ), e.g. one adding a font provider. Read on each call: the filter is added when the
 * scripts load, before any render, so it is the same hook every time.
 */
const useGlobalDataFonts = () =>
	applyFilters(
		'kubio.globalData.useGlobalDataFonts',
		useGlobalDataFontsBase
	)();

export { parseFontVariants };
export default useGlobalDataFonts;
