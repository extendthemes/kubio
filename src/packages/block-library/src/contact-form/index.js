import edit from './edit';
import metadata from './block.json';
import { variationsFilter } from './variations-filter';
import { elementsByName } from './elements';
import { extendBlockMeta } from '@kubio/colibri';
import { BlockIcons } from '@kubio/icons';
import './filters';
import { properties } from './config';
import { getContextPropDefaultValue } from '../common/form-block';
import { __ } from '@wordpress/i18n';
const contextPropsDefault = getContextPropDefaultValue( properties );

const settings = extendBlockMeta( metadata, {
	title: __( 'Contact Form', 'kubio' ),
	keywords: [
		__( 'form', 'kubio' ),
		// translators: search keyword for the contact form block: "contact" as a noun ( contact form ), not the verb
		__( 'contact', 'kubio' ),
	],
	icon: BlockIcons.Contact,
	apiVersion: 3,
	supports: {
		kubio: {
			elementsByName,
		},
		reusable: false,
		html: false,
	},
	edit,
	contextPropsDefault,
	variationsFilter,
} );

export { metadata, settings };
