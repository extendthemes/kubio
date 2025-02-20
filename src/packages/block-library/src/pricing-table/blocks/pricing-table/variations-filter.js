import { __ } from '@wordpress/i18n';

const blockDescription = __(
	'If you have various pricing plans for your product, you can use a pricing table to showcase them.',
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
