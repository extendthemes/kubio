import { LodashBasic } from '../core/lodash-basic';
import _ from 'lodash';

function isNotEmptyButCanBeZero( value ) {
	return (
		value !== '' && value !== null && value !== undefined && value !== false
	);
}

/**
 * A box shadow's `layers` is one value — a CSS box-shadow list — not entries to override one by one: wherever styles
 * are merged (a state over the normal style, a device over desktop, a block over its defaults), the layers come whole
 * from the last source that names them (LodashBasic::keepWholeShadows' twin). An index-wise merge would mix a phone's
 * one layer with desktop's second and third.
 */
/** A shadow's layer naming its whole shape (LodashBasic::isWholeShadowLayer's twin). */
const SHADOW_SHAPE = [ 'x', 'y', 'blur', 'spread', 'color' ];
const isWholeShadowLayer = ( layer ) =>
	!! layer &&
	typeof layer === 'object' &&
	SHADOW_SHAPE.every(
		( k ) =>
			layer[ k ] !== undefined && layer[ k ] !== null && layer[ k ] !== ''
	);

const keepWholeShadows = ( merged, sources ) => {
	if ( ! merged || typeof merged !== 'object' || Array.isArray( merged ) ) {
		return merged;
	}
	Object.keys( merged ).forEach( ( key ) => {
		const value = merged[ key ];
		if ( ! value || typeof value !== 'object' || Array.isArray( value ) ) {
			return;
		}
		const sub = sources.map( ( source ) =>
			source &&
			typeof source === 'object' &&
			source[ key ] &&
			typeof source[ key ] === 'object'
				? source[ key ]
				: null
		);
		if ( key === 'boxShadow' && value.layers ) {
			const last = [ ...sub ]
				.reverse()
				.find(
					( s ) => s && Array.isArray( s.layers ) && s.layers.length
				);
			if ( last ) {
				// a layer the release's control wrote holds only the field it changed (`{ blur: 30 }` on Hover, on a
				// phone): it keeps the index-wise merge under it, as the release drew it (the backwards compatibility
				// list's M-01); a whole layer — every layer the list control writes — is taken as it is
				value.layers = last.layers.map( ( layer, i ) =>
					isWholeShadowLayer( layer )
						? layer
						: value.layers[ i ] ?? layer
				);
			}
		}
		keepWholeShadows( value, sub );
	} );
	return merged;
};

const areAllNonEmpty = ( values ) => {
	const found = LodashBasic.find(
		values,
		( item ) => ! isNotEmptyButCanBeZero( item )
	);
	return ! found;
};

const joinNonEmpty = ( values, join = ' ' ) => {
	const nonEmpty = LodashBasic.filter( values, isNotEmptyButCanBeZero );
	return nonEmpty.join( join );
};

const toPrimitiveValue = function ( value, isUnitLess = false ) {
	if ( LodashBasic.isObject( value ) ) {
		if (
			LodashBasic.has( value, [ 'value' ] ) ||
			LodashBasic.has( value, [ 'unit' ] )
		) {
			return toValueUnitString( value, '', '', isUnitLess );
		}
	} else {
		return value;
	}
};

const addPrimitiveValues = (
	style,
	value,
	propertiesMap,
	unitLessProperties = []
) => {
	LodashBasic.each( propertiesMap, ( cssName, jsonName ) => {
		if ( isNotEmptyButCanBeZero( value[ jsonName ] ) ) {
			const isUnitLess = unitLessProperties.includes( jsonName );
			const property = toPrimitiveValue( value[ jsonName ], isUnitLess );
			if ( isNotEmptyButCanBeZero( property ) ) {
				style[ cssName ] = property;
			}
		}
	} );
	return style;
};

const addValueUnitString = ( style, key, obj ) => {
	const value = toValueUnitString( obj );
	if ( value ) {
		style[ key ] = value;
	}
	return style;
};

const toValueUnitStringFunction = (
	functionName,
	valueUnit,
	defaultValue = '',
	defaultUnit = '',
	isUnitLess = false
) => {
	const value = toValueUnitString( valueUnit, null, defaultUnit, isUnitLess );
	if ( value ) {
		return `${ functionName }(${ value })`;
	}
	return defaultValue;
};

const isCssFunction = ( value ) =>
	typeof value === 'string' &&
	/^\s*(calc|clamp|min|max|var|env)\(/i.test( value );

const toValueUnitString = (
	valueObj,
	defaultValue = '',
	defaultUnit = '',
	isUnitLess = false,
	allowAll = false
) => {
	if ( ! isNotEmptyButCanBeZero( valueObj ) ) {
		return defaultValue;
	}
	if ( LodashBasic.isString( valueObj ) ) {
		if ( valueObj && defaultUnit ) {
			return `${ valueObj }${ defaultUnit }`;
		}

		return valueObj;
	}
	const value = valueObj.value;
	const important = valueObj.important;
	const unit = valueObj.unit || ( ! isUnitLess ? defaultUnit : '' );
	const importantStr = important ? ' !important' : '';
	// a CSS function ( calc / clamp / min / max / var / env ) is the whole value, whatever the unit says
	if ( isCssFunction( value ) ) {
		return `${ value.trim() }${ importantStr }`;
	}
	if (
		isNotEmptyButCanBeZero( value ) &&
		( defaultUnit || isNotEmptyButCanBeZero( unit ) || isUnitLess )
	) {
		return `${ value }${ unit }${ importantStr }`;
	}

	if ( allowAll ) {
		let allowedValue = '';

		if ( isNotEmptyButCanBeZero( value ) ) {
			allowedValue = value;
		}

		if ( isNotEmptyButCanBeZero( unit ) ) {
			allowedValue = allowedValue + unit;
		}

		allowedValue = allowedValue + importantStr;

		return allowedValue;
	}

	return defaultValue;
};

const toValueUnitObject = (
	valueString,
	defaultValue = '',
	defaultUnit = ''
) => {
	valueString = valueString.trim();
	const value = parseFloat( valueString ) || defaultValue;
	const unit =
		valueString.replace( parseFloat( valueString ), '' ) || defaultUnit;

	return { value, unit };
};

const createUnitValueGroup = ( {
	groupName,
	cssName = null,
	default: defaultValue,
} ) => {
	const mergedDefaultValue = LodashBasic.merge(
		{
			value: '',
			unit: 'px',
			important: false,
		},
		defaultValue
	);
	if ( ! cssName ) {
		cssName = LodashBasic.kebabCase( groupName );
	}
	return {
		name: groupName,
		parser: ( value ) => {
			const merged = LodashBasic.merge( {}, mergedDefaultValue, value );
			const style = addValueUnitString( {}, cssName, merged );
			return style;
		},
		default: defaultValue,
	};
};

const createGroup = ( {
	groupName,
	toStyle,
	props,
	default: defaultValue = {},
} ) => {
	if ( props ) {
		defaultValue = LodashBasic.mapValues( props, 'default' );
	}
	return {
		name: groupName,
		parser: ( value, context = {} ) => {
			if ( ! _.isObject( value ) ) {
				return toStyle( {}, value, context );
			}
			const merged = LodashBasic.merge( {}, defaultValue, value );
			const style = toStyle( {}, merged, context );
			return style;
		},
		default: defaultValue,
	};
};

const computeTBLRCss = ( prefix, style = {}, obj ) => {
	LodashBasic.each( obj, ( value, name ) => {
		addValueUnitString( style, prefix + '-' + name, value );
	} );
	return style;
};

const createTBLRDefault = ( sideDefault ) => {
	const defaultValue = {};
	LodashBasic.each( [ 'top', 'bottom', 'left', 'right' ], ( value ) => {
		defaultValue[ value ] = sideDefault;
	} );
	return defaultValue;
};

const mapHideClassesByMedia = ( hiddenByMedia, negateValue = false ) => {
	const hiddenClasses = Object.entries( hiddenByMedia )
		.map( ( [ media, isHidden ] ) => {
			if ( negateValue ) {
				isHidden = ! isHidden;
			}
			return isHidden ? `kubio-hide-on-${ media }` : '';
		} )
		.filter( Boolean );
	return hiddenClasses;
};

export * from './style';
export * from './position';

export {
	areAllNonEmpty,
	keepWholeShadows,
	joinNonEmpty,
	isNotEmptyButCanBeZero,
	addValueUnitString,
	toValueUnitString,
	toValueUnitStringFunction,
	createUnitValueGroup,
	createGroup,
	computeTBLRCss,
	createTBLRDefault,
	toPrimitiveValue,
	addPrimitiveValues,
	toValueUnitObject,
	mapHideClassesByMedia,
};
