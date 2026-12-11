import _ from 'lodash';
import { useSelect } from '@wordpress/data';

import { wpVersionCompare } from '@kubio/utils';
import { useDeepMemo } from '@kubio/core';

const isLessThan71 = wpVersionCompare( '7.1', '<' );

const useCustomFonts = () => {
	const { wordpressCustomFonts } = useSelect( ( select ) => {
		const { getSettings } = select( 'core/block-editor' ) || {};
		const settings = getSettings?.();
		return {
			wordpressCustomFonts:
				settings?.__experimentalFeatures?.typography?.fontFamilies
					?.custom,
		};
	}, [] );

	const customFonts = useDeepMemo( () => {
		if ( isLessThan71 ) {
			return [];
		}
		let normalizedFonts = [];
		try {
			normalizedFonts =
				normalizeWordpressCustomFonts( wordpressCustomFonts );
		} catch ( e ) {
			// eslint-disable-next-line no-console
			console.error( e );
		}

		return normalizedFonts;
	}, [ wordpressCustomFonts ] );
	return {
		customFonts,
	};
};
function normalizeWordpressCustomFonts( fonts ) {
	if ( _.isEmpty( fonts ) || ! Array.isArray( fonts ) ) {
		return [];
	}
	let fontFamiliesNormalised = fonts
		.map( ( fontData ) => {
			const fontCategory = 'custom';

			const { fontFamily, fontFace } = fontData || {};
			const fontFamilyName = fontFamily;

			if (
				_.isEmpty( fontFamilyName ) ||
				_.isEmpty( fontCategory ) ||
				_.isEmpty( fontFace ) ||
				! Array.isArray( fontFace )
			) {
				return null;
			}
			const normalisedVariants = fontFace
				.map( ( fontFaceItem ) => {
					if ( ! _.isObject( fontFaceItem ) ) {
						return null;
					}
					const { fontWeight, fontStyle } = fontFaceItem || {};
					const fontWeightInt = parseInt( fontWeight );
					if ( fontWeightInt === 400 ) {
						if ( fontStyle === 'normal' ) {
							return 'regular';
						}
						if ( fontStyle === 'italic' ) {
							return 'italic';
						}
						//this case should never happen, but just in case
						return fontWeightInt;
					}
					const fontWeightSuffix =
						fontStyle === 'italic' ? 'italic' : '';
					const finalFontWeight = `${ fontWeightInt }${ fontWeightSuffix }`;
					return finalFontWeight;
				} )
				.filter( Boolean );
			if ( _.isEmpty( normalisedVariants ) ) {
				return null;
			}
			return {
				family: fontFamilyName,
				category: fontCategory,
				variants: normalisedVariants,
				fontType: 'custom',
			};
		} )
		.filter( Boolean );

	if ( _.isEmpty( fontFamiliesNormalised ) ) {
		return [];
	}

	fontFamiliesNormalised = _.sortBy( fontFamiliesNormalised, [ 'family' ] );
	return fontFamiliesNormalised;
}

export { useCustomFonts };
