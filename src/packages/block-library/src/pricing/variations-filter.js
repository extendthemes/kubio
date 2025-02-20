import { __ } from '@wordpress/i18n';

const blockDescription = __(
	'Showcase the pricing of your products and services, and make your offers stand out in a stylish matter.',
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
