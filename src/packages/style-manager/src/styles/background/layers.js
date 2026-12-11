import { BackgroundImage } from './image';

// Every background property as a comma list: the layers over the background first, then the main image.
const LAYER_KEYS = {
	backgroundImage: 'none',
	backgroundSize: 'auto',
	backgroundPosition: '0% 0%',
	backgroundRepeat: 'repeat',
	backgroundAttachment: 'scroll',
};

// A noise layer (frosted grain): white speckles whose alpha follows fractal noise. Twin of Background::noiseImage.
const noiseImage = ( noise = {} ) => {
	const opacity = noise.opacity ?? 0.12;
	const frequency = noise.frequency ?? 0.9;
	const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='160' height='160'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='${ frequency }' numOctaves='3' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 ${ opacity } 0 0 0 0'/></filter><rect width='100%' height='100%' filter='url(#n)'/></svg>`;
	const encoded = svg
		.replace( /%/g, '%25' )
		.replace( /#/g, '%23' )
		.replace( /</g, '%3C' )
		.replace( />/g, '%3E' )
		.replace( /"/g, "'" );
	return `url("data:image/svg+xml,${ encoded }")`;
};

// A gradient layer's opacity: the alpha of each color of the gradient multiplied ( a background layer has no opacity of
// its own ). rgba() / rgb() ( a variable inside too: rgba(var(--kubio-color-1),0.8) ) and hex colors; color names stay.
// Twin of Background::gradientWithOpacity.
const ALPHA_DIGITS = 1000;
const withAlpha = ( alpha, opacity ) =>
	Math.round( alpha * opacity * ALPHA_DIGITS ) / ALPHA_DIGITS;

const gradientWithOpacity = ( gradient, opacity ) => {
	const amount = parseFloat( opacity );
	if ( ! gradient || Number.isNaN( amount ) || amount >= 1 ) {
		return gradient;
	}
	const o = Math.max( 0, amount );
	return gradient
		.replace( /rgba?\(((?:[^()]|\([^()]*\))*)\)/gi, ( match, inner ) => {
			const parts = inner.split( ',' );
			const isRgba = /^rgba/i.test( match );
			if ( isRgba && parts.length > 1 ) {
				const alpha = parseFloat( parts.pop() );
				return `rgba(${ parts.join( ',' ) },${ withAlpha(
					Number.isNaN( alpha ) ? 1 : alpha,
					o
				) })`;
			}
			return `rgba(${ inner },${ withAlpha( 1, o ) })`;
		} )
		.replace(
			/#([0-9a-f]{8}|[0-9a-f]{6}|[0-9a-f]{3})\b/gi,
			( match, hex ) => {
				const full =
					hex.length === 3
						? hex.replace( /./g, ( c ) => c + c )
						: hex;
				const [ r, g, b ] = [ 0, 2, 4 ].map( ( i ) =>
					parseInt( full.slice( i, i + 2 ), 16 )
				);
				const alpha =
					full.length === 8
						? parseInt( full.slice( 6, 8 ), 16 ) / 255
						: 1;
				return `rgba(${ r },${ g },${ b },${ withAlpha( alpha, o ) })`;
			}
		);
};

const layerStyle = ( layer = {} ) => {
	const source = layer.source || {};
	const type = source.type || 'image';
	if ( type === 'noise' ) {
		const size = parseInt( source.noise?.size ?? 160, 10 );
		return {
			backgroundImage: noiseImage( source.noise ),
			backgroundSize: `${ size }px ${ size }px`,
			backgroundRepeat: 'repeat',
		};
	}
	if (
		( type === 'image' && ! source.url ) ||
		( type === 'gradient' && ! source.gradient )
	) {
		return null;
	}
	return new BackgroundImage( {
		position: { x: 0, y: 0 },
		...layer,
		source: {
			type,
			...source,
			...( type === 'gradient'
				? {
						gradient: gradientWithOpacity(
							source.gradient,
							layer.opacity
						),
				  }
				: {} ),
		},
	} ).toStyle();
};

const filled = ( v ) => v !== undefined && v !== null && v !== '';

// the images in one background-image value: a composed gradient is several ( a mesh's spots and its base ), and the
// size, position, repeat and attachment lists need one value per image ( CSS cycles a shorter list: the next layer's
// size went to a mesh's spots, tiling them ). Twin of Background::imageCount.
const imageCount = ( value ) => {
	let depth = 0;
	let count = 1;
	for ( const char of String( value || '' ) ) {
		if ( char === '(' ) {
			depth++;
		} else if ( char === ')' ) {
			depth--;
		} else if ( char === ',' && depth === 0 ) {
			count++;
		}
	}
	return count;
};
const repeated = ( value, times ) => Array( times ).fill( value ).join( ', ' );

const withLayers = ( style, layers = [] ) => {
	const lists = Object.fromEntries(
		Object.keys( LAYER_KEYS ).map( ( key ) => [ key, [] ] )
	);
	layers.forEach( ( layer ) => {
		const one = layerStyle( layer || {} );
		if ( ! one ) {
			return;
		}
		const times = imageCount( one.backgroundImage );
		Object.entries( LAYER_KEYS ).forEach( ( [ key, fallback ] ) => {
			const value = filled( one[ key ] ) ? one[ key ] : fallback;
			lists[ key ].push(
				key === 'backgroundImage' ? value : repeated( value, times )
			);
		} );
	} );
	if ( ! lists.backgroundImage.length ) {
		return style;
	}
	const hasMain =
		filled( style.backgroundImage ) && style.backgroundImage !== 'none';
	const next = { ...style };
	const mainTimes = hasMain ? imageCount( style.backgroundImage ) : 0;
	Object.entries( LAYER_KEYS ).forEach( ( [ key, fallback ] ) => {
		if ( hasMain ) {
			const value = filled( style[ key ] ) ? style[ key ] : fallback;
			lists[ key ].push(
				key === 'backgroundImage' ? value : repeated( value, mainTimes )
			);
		}
		next[ key ] = lists[ key ].join( ', ' );
	} );
	return next;
};

export { withLayers, noiseImage, layerStyle, gradientWithOpacity, LAYER_KEYS };
