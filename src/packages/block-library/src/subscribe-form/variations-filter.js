import { __ } from '@wordpress/i18n';

const blockDescription = __(
	'Insert beautiful and engaging forms via shortcode.',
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
