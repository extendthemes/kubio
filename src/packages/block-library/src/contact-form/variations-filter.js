import { __ } from '@wordpress/i18n';

const blockDescription = __(
	'Add a contact form to any page and customize its header, fields, and call to action with ease.',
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
