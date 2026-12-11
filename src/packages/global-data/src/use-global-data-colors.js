import { colorPalettes } from '@kubio/constants';
import { getMonochromaticColors } from '@kubio/style-manager';
import { getColorPalettesAreEqual, useKubioThemeSupport } from '@kubio/utils';
import { useDispatch, useSelect } from '@wordpress/data';
import { useCallback } from '@wordpress/element';
import { each, find, isArray, isEmpty, isString } from 'lodash';
import tinycolor from 'tinycolor2';
import useGlobalDataEntity from './use-global-data-entity';

const generateVariants = ( colorPalette ) => {
	let colorVariants = [];

	each( colorPalette, ( { color, slug } ) => {
		const rgbColor = tinycolor(
			'rgb(' + color.join( ',' ) + ')'
		).toHexString();
		colorVariants = colorVariants.concat(
			getMonochromaticColors( rgbColor ).map(
				( variantColor, variantIndex ) => ( {
					slug: `${ slug }-variant-` + ( variantIndex + 1 ),
					color: [
						parseInt( variantColor._r ),
						parseInt( variantColor._g ),
						parseInt( variantColor._b ),
					],
					parent: slug,
				} )
			)
		);
	} );
	return colorVariants;
};

// A helper to convert hex to rgb string.
const toRgbString = ( hex ) => {
	const tinyColor = tinycolor( hex );
	return tinyColor.toRgbString().replace( /\s/g, '' );
};

// ——— the background tokens (`--kubio-surface`, `--kubio-surface-subtle`): whole colours, apart from the palette's slots
const BACKGROUND_SLUGS = {
	'kubio-surface': 'surface',
	'kubio-surface-subtle': 'surfaceSubtle',
};

const toLinear = ( c ) => {
	c /= 255;
	return c <= 0.04045 ? c / 12.92 : Math.pow( ( c + 0.055 ) / 1.055, 2.4 );
};
const fromLinear = ( c ) =>
	255 *
	( c <= 0.0031308 ? 12.92 * c : 1.055 * Math.pow( c, 1 / 2.4 ) - 0.055 );

const rgbToOklab = ( [ r, g, b ] ) => {
	const [ lr, lg, lb ] = [ r, g, b ].map( toLinear );
	const l = Math.cbrt(
		0.4122214708 * lr + 0.5363325363 * lg + 0.0514459929 * lb
	);
	const m = Math.cbrt(
		0.2119034982 * lr + 0.6806995451 * lg + 0.1073969566 * lb
	);
	const s = Math.cbrt(
		0.0883024619 * lr + 0.2817188376 * lg + 0.6299787005 * lb
	);
	return [
		0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
		1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
		0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
	];
};

const oklabToRgb = ( [ L, a, b ] ) => {
	const l = Math.pow( L + 0.3963377774 * a + 0.2158037573 * b, 3 );
	const m = Math.pow( L - 0.1055613458 * a - 0.0638541728 * b, 3 );
	const s = Math.pow( L - 0.0894841775 * a - 1.291485548 * b, 3 );
	return [
		4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
		-1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
		-0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
	].map( ( c ) =>
		Math.max( 0, Math.min( 255, Math.round( fromLinear( c ) ) ) )
	);
};

// `color-mix(in oklab, a share%, b)`, as the subtle surface's default is drawn
const mixOklab = ( a, b, share ) => {
	const [ x, y ] = [ rgbToOklab( a ), rgbToOklab( b ) ];
	return oklabToRgb(
		x.map( ( v, i ) => v * share + y[ i ] * ( 1 - share ) )
	);
};

/**
 * The background tokens' colours as drawn: the theme's own, else their defaults — the page's colour (slot 5) and 5% of
 * the text colour (slot 6) mixed into the surface.
 *
 * @param {Object} backgrounds  The global data's `backgrounds` (`surface` / `surfaceSubtle`, `[r,g,b]` or null).
 * @param {Array}  colorPalette The palette's slots.
 * @return {{surface: number[], surfaceSubtle: number[]}} The colours, `[r,g,b]`.
 */
const resolveBackgrounds = ( backgrounds, colorPalette ) => {
	const slot = ( n ) =>
		find( colorPalette, { slug: `kubio-color-${ n }` } )?.color || [
			255, 255, 255,
		];
	const own = ( value ) =>
		isArray( value ) && value.length >= 3 ? value.slice( 0, 3 ) : null;
	const surface = own( backgrounds?.surface ) || slot( 5 );
	const surfaceSubtle =
		own( backgrounds?.surfaceSubtle ) ||
		mixOklab( slot( 6 ), surface, 0.05 );
	return { surface, surfaceSubtle };
};

// make sure the slugs are properly formatter
const normalizePalette = ( colorPalette ) => {
	const result = [];

	colorPalette.forEach( ( value, index ) => {
		const color = value.color || value;

		const { r, g, b } = tinycolor(
			isArray( color ) ? `rgb(${ color.join( ',' ) })` : color
		).toRgb();

		result.push( {
			color: [ r, g, b ],
			slug: 'kubio-color-' + ( index + 1 ),
		} );
	} );

	return result;
};

const useGlobalDataColors = () => {
	const { getPathValue, setMultiplePathsValues } = useGlobalDataEntity();

	const getEditorSettings = useSelect(
		( select ) => select( 'core/block-editor' ).getSettings,
		[]
	);
	const updateEditorSettings =
		useDispatch( 'core/block-editor' ).updateSettings;

	const getPalette = useCallback(
		() => getPathValue( 'colors', [] ),
		[ getPathValue ]
	);

	const getPaletteVariants = useCallback( () => {
		let colorVariants = getPathValue( 'colorVariants', null );

		if ( colorVariants === null ) {
			colorVariants = generateVariants( getPathValue( 'colors' ) );
		}

		return colorVariants;
	}, [ getPathValue ] );

	const updateEditorPalette = useCallback(
		( colorPalette ) => {
			const normalPalette = normalizePalette( colorPalette );

			const editorColors = normalPalette.map( ( color ) => {
				return {
					slug: color.slug,
					color: 'rgb(' + color.color.join() + ')',
				};
			} );

			updateEditorSettings( {
				...getEditorSettings(),
				colors: editorColors,
			} );

			return editorColors;
		},
		[ getEditorSettings, updateEditorSettings ]
	);

	const getCurrentPaletteIsCustom = useCallback( ( currentPalette ) => {
		const isCustom = ! colorPalettes.some( ( palette ) =>
			getColorPalettesAreEqual( palette.colors, currentPalette )
		);

		return isCustom;
	}, [] );

	const setPalette = useCallback(
		( colorPalette, shouldUpdateCustomColors = true ) => {
			const normalizedPalette = normalizePalette( colorPalette );

			const normalizedBaseColors = normalizedPalette.map(
				( color ) => color
			);

			const colorVariants = generateVariants( normalizedPalette );

			const extraValues = {};
			const currentPalette = getPalette();

			//save old custom palette
			if (
				shouldUpdateCustomColors &&
				getCurrentPaletteIsCustom( currentPalette )
			) {
				extraValues.customColors = currentPalette;
			}
			setMultiplePathsValues( {
				colors: normalizedBaseColors,
				colorVariants,
				...extraValues,
			} );

			updateEditorPalette( normalizedBaseColors );

			return { colors: normalizedBaseColors, colorVariants };
		},
		[
			getCurrentPaletteIsCustom,
			getPalette,
			setMultiplePathsValues,
			updateEditorPalette,
		]
	);

	const getBackgrounds = useCallback(
		() => getPathValue( 'backgrounds', null ) || {},
		[ getPathValue ]
	);

	/**
	 * The background tokens set: each `[r,g,b]`, or null for its default (the page's colour; 5% of the text in it).
	 *
	 * @param {Object} next `{ surface, surfaceSubtle }`, merged over the current ones.
	 */
	const setBackgrounds = useCallback(
		( next ) => {
			const backgrounds = { ...getBackgrounds(), ...next };
			setMultiplePathsValues( { backgrounds } );
			return backgrounds;
		},
		[ getBackgrounds, setMultiplePathsValues ]
	);

	/** The background tokens' colours as drawn now (`resolveBackgrounds`). */
	const getResolvedBackgrounds = useCallback(
		() => resolveBackgrounds( getBackgrounds(), getPalette() ),
		[ getBackgrounds, getPalette ]
	);

	const parseVariableColor = useCallback(
		(
			value,
			{ colorPalette = null, colorPaletteVariants = null } = {}
		) => {
			if ( ! isString( value ) || isEmpty( value ) ) {
				return value;
			}

			if ( value.indexOf( 'var(' ) === -1 ) {
				return value;
			}

			// remove extra spaces
			value = value.replace( /\s\s+/, '' );

			if ( ! colorPalette ) {
				colorPalette = getPalette();
			}

			// (a background token is a whole colour: `var(--kubio-surface)` → `rgb(…)`, with a fallback written after it
			// by an export for a Kubio without the tokens — `var(--kubio-surface,rgb(255,255,255))` — too)
			const backgrounds = resolveBackgrounds(
				getBackgrounds(),
				colorPalette
			);
			value = value.replace(
				/var\(--(kubio-surface(?:-subtle)?)(?:\s*,\s*(?:[^()]|\([^()]*\))*)?\)/gim,
				( match, slug ) =>
					`rgb(${ backgrounds[ BACKGROUND_SLUGS[ slug ] ].join(
						','
					) })`
			);

			// get vars
			const matches = value.match( /var\(--(.*?)\)/gim ) || [];
			// replace vars with r,g,b,
			if ( ! colorPaletteVariants ) {
				colorPaletteVariants = generateVariants( colorPalette );
			}
			matches.forEach( ( match ) => {
				const slug = match.replace( /var\(--(.*?)\)(.*)/, '$1' );
				const color = find(
					[].concat( colorPalette, colorPaletteVariants ),
					{
						slug,
					}
				)?.color;
				// (a variable it doesn't know stays as it is, not "undefined")
				if ( color ) {
					value = value.replace( match, color );
				}
			} );

			const rgbaParts =
				value.match(
					/rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*(\d+(?:\.\d+)?))?\)/gim
				) || [];

			// look for possible hex values ( rgba with alpha =1 )
			rgbaParts.forEach( ( rgbaPart ) => {
				const color = tinycolor( rgbaPart );
				const alpha = color?.getAlpha();

				if ( alpha === 1 ) {
					value = value.replace( rgbaPart, color.toHexString() );
				}
			} );

			return value;
		},
		[ getBackgrounds, getPalette ]
	);

	const getColorVariableFromValue = useCallback(
		( value ) => {
			const color = tinycolor( value );
			const allColors = [].concat( getPalette(), getPaletteVariants() );

			return allColors.find( ( { color: itemColor } ) => {
				return (
					itemColor[ 0 ] === color._r &&
					itemColor[ 1 ] === color._g &&
					itemColor[ 2 ] === color._b
				);
			} )?.slug;
		},
		[ getPalette, getPaletteVariants ]
	);

	const computedColorToVariable = useCallback(
		( value ) => {
			const colorVar = getColorVariableFromValue( value );
			if ( ! colorVar ) {
				return value;
			}

			const color = tinycolor( value );
			return `rgba(var(--${ colorVar }),${ color.getAlpha() })`;
		},
		[ getColorVariableFromValue ]
	);

	const getCustomPalette = useCallback(
		() => getPathValue( 'customColors', null ),
		[ getPathValue ]
	);
	return {
		getPalette,
		setPalette,
		getPaletteVariants,
		parseVariableColor,
		computedColorToVariable,
		getColorVariableFromValue,
		toRgbString,
		getCustomPalette,
		getBackgrounds,
		setBackgrounds,
		getResolvedBackgrounds,
	};
};

export default useGlobalDataColors;

/**
 * Whether the theme shows the background colors' controls ( add_theme_support( 'kubio_surface_colors' ) ): the
 * Backgrounds rows in Color scheme and in the color pickers. The tokens are printed always.
 *
 * @return {boolean} true on a theme declaring the support
 */
const useSurfaceColorsSupport = () => useKubioThemeSupport( 'surfaceColors' );

export {
	generateVariants,
	normalizePalette,
	resolveBackgrounds,
	useSurfaceColorsSupport,
};
