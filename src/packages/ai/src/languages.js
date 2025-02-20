import { getBackendData } from '@kubio/utils';
import { __ } from '@wordpress/i18n';

export const getContentLanguages = () => {
	return getBackendData( 'aiLanguages', {
		en_EN: 'English (US)',
	} );
};

export const getContentLanguageStyles = () => {
	return getBackendData( 'aiLanguageStyles', {
		natural: {
			label: __( 'Natural', 'kubio' ),
			description: __(
				"Is the default language style. It can adapt to some extent depending on the cues from the user's input.",
				'kubio'
			),
		},
	} );
};
