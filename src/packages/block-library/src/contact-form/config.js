import { properties as baseProperties } from '../common/form-block/config';
import { __ } from '@wordpress/i18n';

const noticesValues = {
	INFO: 'info',
	ERROR: 'error',
	FIELD_ERRORS: 'fieldErrors',
	SUCCESS: 'success',
};

const noticesOptions = [
	{ label: __( 'Info', 'kubio' ), value: noticesValues.INFO },
	{ label: __( 'Error', 'kubio' ), value: noticesValues.ERROR },
	// the messages under the invalid fields: Contact Form 7 and Forminator only
	{ label: __( 'Field errors', 'kubio' ), value: noticesValues.FIELD_ERRORS },
	{ label: __( 'Success', 'kubio' ), value: noticesValues.SUCCESS },
];
const notices = {
	values: noticesValues,
	options: noticesOptions,
	default: noticesValues.INFO,
};

const FORM_TYPES = {
	CONTACT_FORM_7: 'contact-form-7',
	WP_FORM: 'wpforms',
	FORMINATOR: 'forminator_form',
	OTHER: 'other',
};

const supportedPlugins = [
	{
		label: __( 'Forminator', 'kubio' ),
		value: 'forminator',
	},
	{
		label: __( 'Contact Form 7', 'kubio' ),
		value: 'contact form 7',
	},
	{
		label: __( 'WpForms', 'kubio' ),
		value: 'WPForms',
	},
];

const getFormType = ( shortode ) => {
	const FORM_SHORTCODES = Object.values( FORM_TYPES );
	// eslint-disable-next-line no-shadow
	const tag = FORM_SHORTCODES.find( ( tag ) => shortode.includes( tag ) );
	if ( tag ) {
		return tag;
	}
	return FORM_TYPES.OTHER;
};
const getFormIs = ( formType ) => {
	return {
		contactForm: formType === FORM_TYPES.CONTACT_FORM_7,
		forminator: formType === FORM_TYPES.FORMINATOR,
		wpForm: formType === FORM_TYPES.WP_FORM,
		other: formType === FORM_TYPES.OTHER,
	};
};

const properties = {
	...baseProperties,
	notices,
	supportedPlugins,
};

export { FORM_TYPES, properties, getFormType, getFormIs };
