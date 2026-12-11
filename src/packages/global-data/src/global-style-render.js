import { cleanCustomCss, GlobalStyleRender } from '@kubio/style-manager';
import { loadGoogleFonts } from '@kubio/utils';

const renderGlobalNode = ( dataHelper, document ) => {
	const vSpaceByMedia = dataHelper.getPropByMedia( 'vSpace' );
	const hSpaceByMedia = dataHelper.getPropByMedia( 'hSpace' );

	new GlobalStyleRender( {
		...dataHelper.sharedData,
		document,
	} ).render( {
		vSpaceByMedia,
		hSpaceByMedia,
	} );
};

const renderAdditionalCSS = ( data, ownerDocument ) => {
	const elementId = 'kubio-global-additional-css';
	const document = ownerDocument || window.document;
	let styleHolder = document.querySelector( `#${ elementId }` );

	if ( ! styleHolder ) {
		styleHolder = document.createElement( 'style' );
		document.head.append( styleHolder );
	}

	// as text, never markup, and only what may be printed (WordPress's rule for custom CSS: no tags in it)
	styleHolder.id = elementId;
	styleHolder.textContent = cleanCustomCss( data, false );
};

const renderGoogleUsedFonts = ( data, document ) => {
	if ( ! data ) {
		return;
	}

	loadGoogleFonts( data, document );
};

const renderGlobalStyle = ( globalStyleHelper, ownerDocument ) => {
	renderGlobalNode( globalStyleHelper, ownerDocument );
};

export default renderGlobalStyle;

export { renderAdditionalCSS, renderGoogleUsedFonts };

/**
 * The background tokens, as `kubio_background_color_vars` prints them: whole colours (the theme's own `[r,g,b]`, else
 * the page's colour for the surface and 5% of the text colour mixed into it for the subtle one).
 *
 * @param {Object} backgrounds The global data's `backgrounds` (`surface` / `surfaceSubtle`, `[r,g,b]` or null).
 * @return {string[]} The rules, `--name:value`.
 */
const backgroundColorRules = ( backgrounds = {} ) => {
	const rgb = ( value ) =>
		Array.isArray( value ) && value.length >= 3
			? `rgb(${ value.slice( 0, 3 ).join( ',' ) })`
			: null;
	return [
		`--kubio-surface:${
			rgb( backgrounds?.surface ) || 'rgb(var(--kubio-color-5))'
		}`,
		`--kubio-surface-subtle:${
			rgb( backgrounds?.surfaceSubtle ) ||
			'color-mix(in oklab, rgb(var(--kubio-color-6)) 5%, var(--kubio-surface))'
		}`,
	];
};

export const getColorsCSS = ( {
	colorPalette,
	colorVariants,
	backgrounds,
} ) => {
	const colors = [ ...colorPalette, ...colorVariants ];

	const vars = colors
		.map( ( color ) => `--${ color.slug }:${ color.color.join() }` )
		.concat( backgroundColorRules( backgrounds ) );

	const varsCSS = `:root{\n${ vars.join( ';\n' ) }\n}`;

	const colorClasses = [];

	const colorPalettePrefixes = [ '.has-', '[data-kubio] .has-' ];
	const colorPaletteSuffixes = {
		'.has-': 'color',
		'[data-kubio] .has-': 'background-color',
	};

	colorPalette.forEach( ( color ) => {
		colorPalettePrefixes.forEach( ( prefix ) => {
			Object.keys( colorPaletteSuffixes ).forEach( ( suffix ) => {
				const prop = colorPaletteSuffixes[ suffix ];
				colorClasses.push(
					`${ prefix }${ color.slug }${ suffix }{${ prop }:rgb(var(--${ color.slug }))}`
				);
			} );
		} );
	} );

	const classesCSS = colorClasses.join( ' ' );

	return `${ varsCSS } ${ classesCSS }`;
};
