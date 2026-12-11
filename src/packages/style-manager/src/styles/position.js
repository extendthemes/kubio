// position — JS twin of lib/src/Core/StyleManager/Props/Position.php.
//
// Bucket shape: bare string ('static' | 'relative' | 'absolute' | 'fixed' |
// 'sticky') OR `{ value: 'relative' }` for shape consistency. Values
// outside the allowed enum are silently dropped, matching kubio's
// "unknown bucket → no-op" behaviour. Author-set 'static' DOES emit so
// authors can explicitly reset position from a base/desktop override.

import { createGroup } from '../utils';

const ALLOWED = [ 'static', 'relative', 'absolute', 'fixed', 'sticky' ];

const getPositionCss = ( style = {}, value ) => {
	const resolved = value && typeof value === 'object' ? value.value : value;
	if ( typeof resolved !== 'string' || resolved === '' ) {
		return style;
	}
	if ( ! ALLOWED.includes( resolved ) ) {
		return style;
	}
	style.position = resolved;
	return style;
};

export default createGroup( {
	groupName: 'position',
	toStyle: getPositionCss,
	default: { value: '' },
} );
