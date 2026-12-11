import { __ } from '@wordpress/i18n';

const blockDescription = __(
	'Make your social media profiles stand out across your website. From Instagram to Snapchat and YouTube, you can add any icon you need and style it to match your brand.',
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
