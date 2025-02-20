import { __ } from '@wordpress/i18n';

const blockDescription = __(
	'Display images, videos, testimonials, products, and their features in beautifully displayed carousels.',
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
