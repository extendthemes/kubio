// aspect-ratio — JS twin of lib/src/Core/StyleManager/Props/AspectRatio.php.
//
// A box's shape as width / height ("4/3", "16/9", "1"), its height following its width; a picture keeps the box's
// shape and its object-fit decides what of it shows (Image › Dimensions). Bucket shape: a string ("4/3") or
// `{ value: "4/3" }`; "auto" or empty draws nothing (the element's own shape), anything but numbers over numbers is
// dropped.

import { createGroup, isNotEmptyButCanBeZero } from '../utils';

const RATIO = /^\d+(\.\d+)?(\s*\/\s*\d+(\.\d+)?)?$/;

const getAspectRatioCss = ( style = {}, value ) => {
	const resolved = value && typeof value === 'object' ? value.value : value;
	if ( ! isNotEmptyButCanBeZero( resolved ) ) {
		return style;
	}
	const ratio = String( resolved ).trim();
	if ( ! RATIO.test( ratio ) ) {
		return style;
	}
	style[ 'aspect-ratio' ] = ratio.replace( /\s+/g, '' );
	return style;
};

export default createGroup( {
	groupName: 'aspectRatio',
	toStyle: getAspectRatioCss,
	default: { value: '' },
} );
