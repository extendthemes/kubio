import { __ } from '@wordpress/i18n';
import _ from 'lodash';
const stringsById = {
	pro: {
		pricing_link: top.kubioUtilsData.upgrade_url,
		upgrade: {
			label: __( 'Upgrade to PRO', 'kubio' ),
		},
		advancedPanel: {
			title: __( 'Advanced styling is a PRO feature', 'kubio' ),
			msg: __( 'Fine-tune every detail, on every device.', 'kubio' ),
		},
		try: {
			label: __( 'Try PRO Online', 'kubio' ),
			msg: __( 'Get unlimited options with Kubio PRO', 'kubio' ),
			link: top.kubioUtilsData.theme_try_online,
		},
		popup: {
			option: __(
				'This option is available only in the PRO version.',
				'kubio'
			),
		},
		infobox: {
			default: __(
				'More customization options available in the PRO version.',
				'kubio'
			),
		},
	},
};

const DISABLE_TRY_ONLY = window.kubioUtilsData?.enable_try_online !== true;

const getStringValueWithId = ( id ) => {
	return _.get( stringsById, id, '' );
};

export { stringsById, getStringValueWithId, DISABLE_TRY_ONLY };
