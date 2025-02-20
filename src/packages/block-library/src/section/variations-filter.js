import { __ } from '@wordpress/i18n';

const blockDescription = __(
	'Add a website section to your page. Add or remove columns, and stylize them til pixel-perfect.',
	'kubio'
);

const variationsFilter = ( variation ) => {
	if ( variation?.isDefault ) {
		return {
			...variation,
			description: blockDescription,
			innerBlocks: [],
		};
	}

	return variation;
};

export { variationsFilter };
