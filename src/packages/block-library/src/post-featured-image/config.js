import { __ } from '@wordpress/i18n';
import { defaultAssetURL } from '@kubio/utils';
import { BackgroundUiUtils } from '@kubio/controls';

const aspectRatioOptions = [
	{ value: '16-9', label: __( '16:9 - HD', 'kubio' ) },
	{ value: '4-3', label: __( '4:3', 'kubio' ) },
	{ value: '1-1', label: __( '1:1', 'kubio' ) },
	{ value: 'custom', label: __( 'Custom', 'kubio' ) },
];

const getAspectRatioClass = ( aspectRatioValue ) => {
	return `h-aspect-ratio--${ aspectRatioValue }`;
};

const imageSizeValues = {
	COVER: 'cover',
	CONTAIN: 'contain',
	FILL: 'fill',
};
const imageSizeOptions = [
	{
		value: imageSizeValues.COVER,
		label: __( 'Cover', 'kubio' ),
	},
	{
		value: imageSizeValues.CONTAIN,
		label: __( 'Contain', 'kubio' ),
	},
	{
		value: imageSizeValues.FILL,
		label: __( 'Natural size', 'kubio' ),
	},
];

const imageSize = {
	values: imageSizeValues,
	options: imageSizeOptions,
};
const imagePositionOptions = BackgroundUiUtils.ImageProperties.position.filter(
	( item ) => item.value !== 'custom'
);

const imagePosition = {
	options: imagePositionOptions,
};

const defaultImageUrl = defaultAssetURL( 'featured-image-placeholder.png' );

const properties = {
	imageSize,
	defaultImageUrl,
	imagePosition,
	aspectRatioOptions,
};
export { properties, getAspectRatioClass };
