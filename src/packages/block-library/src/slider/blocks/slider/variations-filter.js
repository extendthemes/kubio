import { __ } from '@wordpress/i18n';

const blockDescription = __(
	'Showcase testimonials, images, projects, and more, using sliders. Customize their transitions, arrows or dots, and everything in between.',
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
