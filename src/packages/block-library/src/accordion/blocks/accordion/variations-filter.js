import { __ } from '@wordpress/i18n';

const blockDescription = __(
	'Display creative collapsible texts in a dropdown manner. Stylize them according to your vision.',
	'kubio'
);

const variationsFilter = ( variation ) => {
	if ( variation?.isDefault ) {
		return {
			...variation,
			description: blockDescription,
		};
	}

	return variation;
};

export { variationsFilter };
