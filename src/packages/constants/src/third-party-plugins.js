import { __ } from '@wordpress/i18n';

const THIRD_PARTY_PLUGINS = {
	CONTACT_FORM_7: 'contact-form-7',
	MAILCHIMP: 'mailchimp-for-wp',
};

const DEFAULT_PLUGIN_FOR_PURPOSE = {
	CONTACT_FORM: THIRD_PARTY_PLUGINS.CONTACT_FORM_7,
	SUBSCRIBE_FORM: THIRD_PARTY_PLUGINS.MAILCHIMP,
};

const THIRD_PARTY_PLUGINS_DETAILS = {
	[ THIRD_PARTY_PLUGINS.CONTACT_FORM_7 ]: {
		label: 'Contact form 7',
		description: __(
			'Contact form plugin',
			'kubio'
		),
	},
};
export {
	THIRD_PARTY_PLUGINS,
	DEFAULT_PLUGIN_FOR_PURPOSE,
	THIRD_PARTY_PLUGINS_DETAILS,
    
};
