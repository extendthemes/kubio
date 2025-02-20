import { getBackendData } from '@kubio/utils';
import { __ } from '@wordpress/i18n';

export const getBusinessTypes = () => {
	return getBackendData( 'aiBusinessTypes', {
		natural: {
			label: __( 'Business', 'kubio' ),
			value: 'Business',
			description: __(
				'Resources and insights for starting, managing, and growing businesses.',
				'kubio'
			),
		},
	} );
};
