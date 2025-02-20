import { __ } from '@wordpress/i18n';
import { metadata } from './settings';

const blockDescription = __(
	'Use this block to improve website navigation and to give users an overview of where they are on your site.',
	'kubio'
);

const variationsFilter = ( variation ) => {
	variation.attributes.kubio.style = metadata.supports.kubio.default;

	if ( variation?.isDefault ) {
		return {
			...variation,
			description: blockDescription,
		};
	}

	return variation;
};

export { variationsFilter };
