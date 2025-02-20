import { __ } from '@wordpress/i18n';

const blockDescription = __(
	'Add flip effects to various elements on your website. Make edits to effect duration and direction.',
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
