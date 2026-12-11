import { EMPTY_OBJECT } from '@kubio/constants';
import {
	applyFormat,
	getActiveFormat,
	removeFormat,
} from '@wordpress/rich-text';
import { isEmpty, isNull, isObject, isUndefined } from 'lodash';

function parseCSS( css = '', properties = [] ) {
	const el = document.createElement( 'x-dummy-node' );
	el.style.cssText = css;
	const style = el.style;

	const obj = {};
	for ( let i = 0; i < properties.length; i++ ) {
		const prop = properties[ i ];
		const value = style[ prop ] || style.getPropertyValue( prop );

		if ( ! isUndefined( value ) && value !== '' ) {
			obj[ prop ] = value;
		}
	}
	return obj;
}

export const parseFormatCSS = ( value, name, properties ) => {
	const activeFormat = getActiveFormat( value, name );

	if ( ! activeFormat ) {
		return EMPTY_OBJECT;
	}

	return parseCSS( activeFormat.attributes.style || '', properties );
};

export const getCSSProperty = ( value, name, property ) => {
	const css = parseFormatCSS( value, name, [ property ] );
	return css[ property ];
};

export const getCSSProperties = ( value, name, properties ) => {
	const css = parseFormatCSS( value, name, properties );
	return properties.reduce( ( acc, property ) => {
		if ( isUndefined( css[ property ] ) ) {
			return acc;
		}

		acc[ property ] = css[ property ];
		return acc;
	}, {} );
};

export const setCSSProperty = ( value, name, property, propertyValue ) => {
	const activeFormat = getActiveFormat( value, name );

	const { attributes: { style: _, ...attrsRest } = EMPTY_OBJECT } =
		activeFormat || EMPTY_OBJECT;

	const css = {
		...parseFormatCSS( value, name ),
		[ property ]: propertyValue,
	};

	let style;

	if ( ! isEmpty( css ) ) {
		style = Object.entries( css )
			.map( ( [ key, val ] ) => `${ key }:${ val }` )
			.join( ';' );
	}

	const nextFormats = applyFormat( value, {
		type: name,
		attributes: {
			...attrsRest,
			style,
		},
	} );

	return {
		...nextFormats,
		activeFormats: [ ...( nextFormats.activeFormats || [] ) ],
	};
};

export const setCSSProperties = ( value, name, properties ) => {
	const activeFormat = getActiveFormat( value, name );

	const { attributes: { style: _, ...attrsRest } = EMPTY_OBJECT } =
		activeFormat || EMPTY_OBJECT;

	const css = { ...parseFormatCSS( value, name ) };

	Object.entries( properties ).forEach( ( [ key, val ] ) => {
		if ( isUndefined( val ) ) {
			return;
		}

		if ( isNull( val ) ) {
			delete css[ key ];
			return;
		}

		let normalizedValue = val;
		if ( isObject( val ) ) {
			normalizedValue = `${ val.value }${ val.unit }`;
		}

		css[ key ] = normalizedValue;
	} );

	let nextFormats = value;

	// if css to apply is empty, it means we need to remove the format. as no prop is left.
	if ( isEmpty( css ) ) {
		nextFormats = removeFormat( value, name );
	} else {
		let style;

		if ( ! isEmpty( css ) ) {
			style = Object.entries( css )
				.map( ( [ key, val ] ) => `${ key }:${ val }` )
				.join( ';' );
		}

		nextFormats = applyFormat( value, {
			type: name,
			attributes: {
				...attrsRest,
				style,
			},
		} );
	}

	return {
		...nextFormats,
		activeFormats: [ ...( nextFormats.activeFormats || [] ) ],
	};
};

export const normalizeWeight = ( weight ) => {
	let value = weight;
	switch ( weight ) {
		case 'normal':
		case '400':
		case undefined:
		case null:
			value = 400;
			break;
		case 'bold':
		case '700':
		case 'bolder':
			value = 700;
			break;

		default:
			value = parseInt( weight );
	}

	if ( isNaN( value ) || value <= 500 ) {
		return 400;
	}

	return 700;
};
