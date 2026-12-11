// z-index — JS twin of lib/src/Core/StyleManager/Props/ZIndex.php.
//
// Bucket shape: bare integer (`5`, `-1`, `9999`) OR `{ value: N }` for
// shape consistency with the value/unit family. Bucket key in JSON is
// `zIndex` (camelCase, matching kubio's existing conventions in
// MultipleImage.php and the `frameImage` config); the emitted CSS rule
// is `z-index` (kebab).
//
// Empty / non-numeric values are silently dropped. `0` is preserved
// (distinct from `null`) — `z-index: 0` is meaningful when a stacking
// context is created elsewhere.

import { createGroup, isNotEmptyButCanBeZero } from '../utils';

const getZIndexCss = ( style = {}, value ) => {
	const resolved = value && typeof value === 'object' ? value.value : value;
	if ( ! isNotEmptyButCanBeZero( resolved ) ) {
		return style;
	}
	const n = Number( resolved );
	if ( Number.isNaN( n ) ) {
		return style;
	}
	style[ 'z-index' ] = String( n );
	return style;
};

export default createGroup( {
	groupName: 'zIndex',
	toStyle: getZIndexCss,
	default: { value: '' },
} );
