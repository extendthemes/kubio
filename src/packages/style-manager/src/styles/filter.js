import { createGroup, isNotEmptyButCanBeZero } from '../utils';

// `filter` and `backdrop-filter`: a list of filter functions, each `{ value, unit }`, in a fixed order —
// `{ blur: { value: 12, unit: 'px' }, saturate: { value: 180, unit: '%' } }` → `blur(12px) saturate(180%)`.
// Twin of lib/src/Core/StyleManager/Props/Filter.php.
const FUNCTIONS = {
	blur: 'px',
	brightness: '%',
	contrast: '%',
	saturate: '%',
	grayscale: '%',
	sepia: '%',
	invert: '%',
	hueRotate: 'deg',
	opacity: '%',
};

const filterCss = ( cssName ) => ( computedStyle, value = {} ) => {
	if ( ! value || typeof value !== 'object' ) {
		return computedStyle;
	}
	if ( value.none ) {
		computedStyle[ cssName ] = 'none';
		return computedStyle;
	}
	const parts = [];
	Object.keys( FUNCTIONS ).forEach( ( fn ) => {
		const item = value[ fn ];
		if ( item === undefined || item === null ) {
			return;
		}
		const v = typeof item === 'object' ? item.value : item;
		if ( ! isNotEmptyButCanBeZero( v ) ) {
			return;
		}
		const unit = ( typeof item === 'object' && item.unit ) || FUNCTIONS[ fn ];
		parts.push( `${ fn === 'hueRotate' ? 'hue-rotate' : fn }(${ v }${ unit })` );
	} );
	if ( parts.length ) {
		computedStyle[ cssName ] = parts.join( ' ' );
	}
	return computedStyle;
};

export const filter = createGroup( {
	groupName: 'filter',
	toStyle: filterCss( 'filter' ),
	default: {},
} );

export const backdropFilter = createGroup( {
	groupName: 'backdropFilter',
	toStyle: filterCss( 'backdropFilter' ),
	default: {},
} );

export const FILTER_FUNCTIONS = FUNCTIONS;
