import { registerFormatType } from '@wordpress/rich-text';
import { has, isArray, isEmpty } from 'lodash';
import { withKubioToolbarItem } from './with-kubio-toolbar-item';

const register = ( {
	title,
	name,
	cssProperties = null,
	className,
	edit,
	attributes = null,
	tagName = 'span',
	...rest
} ) => {
	let formatAttributes = {};

	if ( cssProperties ) {
		formatAttributes = {
			...formatAttributes,
			style: 'style',
		};
	}

	if ( isArray( attributes ) && ! isEmpty( attributes ) ) {
		attributes.forEach( ( attr ) => {
			if ( has( formatAttributes, attr ) ) {
				return;
			}

			formatAttributes[ attr ] = attr;
		} );
	}

	return registerFormatType( name, {
		name,
		title,
		tagName,
		className,
		interactive: false,
		object: false,
		attributes: formatAttributes,
		edit: withKubioToolbarItem( {
			formatName: name,
			cssProperties,
			attributes,
			...rest,
		} )( edit ),
	} );
};

export const registerTypographyKubioFormatType = ( {
	title,
	name,
	cssProperties = null,
	className,
	edit,
	...rest
} ) => {
	return register( {
		title,
		name,
		cssProperties,
		className,
		edit,
		attributes: null,
		...rest,
	} );
};

export const registerAttributesKubioFormatType = ( {
	title,
	name,
	attributes = null,
	className,
	edit,
	...rest
} ) => {
	return register( {
		title,
		name,
		cssProperties: null,
		className,
		edit,
		attributes,
		...rest,
	} );
};
