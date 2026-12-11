import {
	Booking,
	Contact,
	Link,
	Newsletter,
	Phone,
	Whatsapp,
} from '@kubio/icons';
import { __, sprintf } from '@wordpress/i18n';
import _ from 'lodash';
import { getBackendData } from '@kubio/utils';

const SITELEADS_PLUGIN_SLUG = 'siteleads';
const SITELEADS_PRO_PLUGIN_SLUG = 'siteleads-pro';
const NEWSLETTER_PLUGIN_SLUG = 'iconvert-promoter';
const NEWSLETTER_PRO_PLUGIN_SLUG = 'iconvert-promoter-pro';
const CONTACT_FORM_PLUGIN_SLUG = 'contact-form-7';
const FLUENT_BOOKING_PLUGIN_SLUG = 'fluent-booking';

const PLUGINS_LABELS_BY_SLUG = {
	[ SITELEADS_PLUGIN_SLUG ]: 'Siteleads',
	[ NEWSLETTER_PLUGIN_SLUG ]: 'iConvert Promoter',
	[ CONTACT_FORM_PLUGIN_SLUG ]: 'Contact Form 7',
	[ FLUENT_BOOKING_PLUGIN_SLUG ]: 'Fluent Booking',
};
const getPluginLabelBySlug = ( slug ) => {
	return _.get( PLUGINS_LABELS_BY_SLUG, slug, slug );
};
const linkTypeValues = {
	LINK: 'link',
	PHONE: 'phone',
	WHATSAPP: 'whatsapp',
	NEWSLETTER: 'newsletter',
	CONTACT_FORM: 'contact-form',
	FLUENT_BOOKING: 'fluent-booking',
};
const allowSiteLeadsRecommendations = getBackendData(
	'allowSiteLeadsRecommendations'
);
const linkTypeOptions = [
	{
		label: __( 'Open a Link', 'kubio' ),
		value: linkTypeValues.LINK,
		icon: Link,
	},
	{
		label: __( 'Call a Phone Number', 'kubio' ),
		value: linkTypeValues.PHONE,
		description: allowSiteLeadsRecommendations
			? sprintf(
					// translators: %s: the plugin name
					__( `Installs the %s plugin`, 'kubio' ),
					getPluginLabelBySlug( SITELEADS_PLUGIN_SLUG )
			  )
			: undefined,
		icon: Phone,
	},
	{
		label: __( 'Open a WhatsApp Chat', 'kubio' ),
		value: linkTypeValues.WHATSAPP,
		description: allowSiteLeadsRecommendations
			? sprintf(
					// translators: %s: the plugin name
					__( `Installs the %s plugin`, 'kubio' ),
					getPluginLabelBySlug( SITELEADS_PLUGIN_SLUG )
			  )
			: undefined,
		icon: Whatsapp,
	},
	{
		label: __( 'Open an Email Capture Form', 'kubio' ),
		value: linkTypeValues.NEWSLETTER,
		description: sprintf(
			// Translators: %s is the plugin name.
			__( `Installs %s plugin`, 'kubio' ),
			getPluginLabelBySlug( NEWSLETTER_PLUGIN_SLUG )
		),
		icon: Newsletter,
	},
	{
		label: __( 'Open a Contact / Quotation Form', 'kubio' ),
		value: linkTypeValues.CONTACT_FORM,
		description: sprintf(
			// Translators: %s is the plugin name.
			__( `Installs %s plugin`, 'kubio' ),
			getPluginLabelBySlug( CONTACT_FORM_PLUGIN_SLUG )
		),
		icon: Contact,
	},
	{
		label: __( 'Open an Appointment Booking form', 'kubio' ),
		value: linkTypeValues.FLUENT_BOOKING,
		description: sprintf(
			// Translators: %s is the plugin name.
			__( `Installs %s plugin`, 'kubio' ),
			getPluginLabelBySlug( FLUENT_BOOKING_PLUGIN_SLUG )
		),
		icon: Booking,
	},
];

export {
	SITELEADS_PLUGIN_SLUG,
	CONTACT_FORM_PLUGIN_SLUG,
	FLUENT_BOOKING_PLUGIN_SLUG,
	getPluginLabelBySlug,
	linkTypeOptions,
	linkTypeValues,
	NEWSLETTER_PLUGIN_SLUG,
	NEWSLETTER_PRO_PLUGIN_SLUG,
	PLUGINS_LABELS_BY_SLUG,
	SITELEADS_PRO_PLUGIN_SLUG,
};
