// mask — JS twin of lib/src/Core/StyleManager/Props/Mask.php.
//
// The element turns see-through where the mask's gradient is transparent (everything in it fades together, what lies
// behind shows through). Bucket shape: { type: '' | 'fade' | 'custom', direction, start, image } — see Mask.php. An
// empty type writes nothing.

import { createGroup } from '../utils';

const DIRECTIONS = [
	'to bottom',
	'to top',
	'to left',
	'to right',
	'edges-y',
	'edges-x',
	'radial',
];
const GRADIENT = /^(repeating-)?(linear|radial|conic)-gradient\(/;

export const maskGradient = ( value ) => {
	if ( ! value || typeof value !== 'object' ) {
		return '';
	}
	if ( value.type === 'custom' ) {
		const image = String( value.image ?? '' ).trim();
		return GRADIENT.test( image ) ? image : '';
	}
	if ( value.type !== 'fade' ) {
		return '';
	}
	const direction = DIRECTIONS.includes( value.direction )
		? value.direction
		: 'to bottom';
	const n = parseFloat( value.start );
	const start = Number.isFinite( n ) ? Math.max( 0, Math.min( 100, n ) ) : 75;
	if ( direction === 'radial' ) {
		return `radial-gradient(closest-side, #000 ${ start }%, transparent 100%)`;
	}
	if ( direction === 'edges-y' || direction === 'edges-x' ) {
		const solid = Math.max( 50, start );
		const axis = direction === 'edges-y' ? 'to bottom' : 'to right';
		return `linear-gradient(${ axis }, transparent 0%, #000 ${
			100 - solid
		}%, #000 ${ solid }%, transparent 100%)`;
	}
	return `linear-gradient(${ direction }, #000 ${ start }%, transparent 100%)`;
};

const getMaskCss = ( style = {}, value ) => {
	const gradient = maskGradient( value );
	if ( ! gradient ) {
		return style;
	}
	style[ '-webkit-mask-image' ] = gradient;
	style[ 'mask-image' ] = gradient;
	style[ '-webkit-mask-repeat' ] = 'no-repeat';
	style[ 'mask-repeat' ] = 'no-repeat';
	style[ '-webkit-mask-size' ] = '100% 100%';
	style[ 'mask-size' ] = '100% 100%';
	return style;
};

export default createGroup( {
	groupName: 'mask',
	toStyle: getMaskCss,
	default: { type: '', direction: 'to bottom', start: 75, image: '' },
} );
