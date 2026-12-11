import { areAllNonEmpty, createGroup } from '../utils';
import { LodashBasic } from '../core/lodash-basic';
import { types } from '../types';

const defaultValue = types.props.boxShadow.default;

const defaultLayer = ( defaultValue.layers && defaultValue.layers[ 0 ] ) || {};

// Every layer, in order (a CSS box-shadow list) — BoxShadow.php's twin.
const getBoxShadowCss = function ( computedStyle, value ) {
	const enabled = value.enabled;
	if ( ! enabled ) {
		return {
			boxShadow: 'none',
		};
	}
	// no layers ( the release's switch wrote `enabled` alone ): the default layer, as the release drew it
	const layers = value.layers?.length ? value.layers : [ {} ];
	const shadows = layers
		.map( ( raw ) => LodashBasic.merge( {}, defaultLayer, raw ) )
		.filter( ( layer ) =>
			areAllNonEmpty( LodashBasic.omit( layer, 'inset' ) )
		)
		.map( ( layer ) =>
			`${ layer.x }px ${ layer.y }px ${ layer.blur }px ${ layer.spread }px ${ layer.color } ${ layer.inset }`.trim()
		);
	if ( shadows.length ) {
		computedStyle.boxShadow = shadows.join( ', ' );
	}
	return computedStyle;
};

export default createGroup( {
	groupName: 'boxShadow',
	toStyle: getBoxShadowCss,
	default: defaultValue,
} );
