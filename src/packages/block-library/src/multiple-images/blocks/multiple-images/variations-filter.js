import { __ } from '@wordpress/i18n';

const blockDescription = __(
	'Create visually appealing image collages using frames, overlays, shadows, borders, and other styling options.',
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
