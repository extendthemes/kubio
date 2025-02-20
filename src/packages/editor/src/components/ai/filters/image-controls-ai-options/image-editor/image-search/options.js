import { __ } from '@wordpress/i18n';

const imageSizeOptions = [
	{ value: 'large', label: __( 'Large', 'kubio' ) },
	{ value: 'medium', label: __( 'Medium', 'kubio' ) },
	{ value: 'small', label: __( 'Small', 'kubio' ) },
	{ value: 'tiny', label: __( 'Tiny', 'kubio' ) },
];

const imageOrientationOptions = [
	{ value: 'landscape', label: __( 'Landscape', 'kubio' ) },
	{ value: 'portrait', label: __( 'Portrait', 'kubio' ) },
	{ value: 'square', label: __( 'Square', 'kubio' ) },
	{ value: 'original', label: __( 'Same as current image', 'kubio' ) },
];

export { imageSizeOptions, imageOrientationOptions };
