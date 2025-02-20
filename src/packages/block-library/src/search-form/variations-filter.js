import { __ } from '@wordpress/i18n';

const blockDescription = __(
	'Add a search bar to your blog or website to ensure smooth and intuitive navigation of your visitors.',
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
