import { __ } from '@wordpress/i18n';

const blockDescription = __(
	'Show off various stats on your website using animated Counter block for Gutenberg.',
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
