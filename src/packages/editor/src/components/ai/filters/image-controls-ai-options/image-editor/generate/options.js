import { getBackendData } from '@kubio/utils';
import { __ } from '@wordpress/i18n';

const MIN_NUM_OF_IMAGES = 1;
const MAX_NUM_OF_IMAGES = 4;

const imageStyles = [
	{ value: '3d-model', label: __( '3D Model', 'kubio' ) },
	{ value: 'analog-film', label: __( 'Analog Film', 'kubio' ) },
	{ value: 'anime', label: __( 'Anime', 'kubio' ) },
	{ value: 'cinematic', label: __( 'Cinematic', 'kubio' ) },
	{ value: 'comic-book', label: __( 'Comic Book', 'kubio' ) },
	{ value: 'digital-art', label: __( 'Digital Art', 'kubio' ) },
	{ value: 'enhance', label: __( 'Enhance', 'kubio' ) },
	{ value: 'fantasy-art', label: __( 'Fantasy Art', 'kubio' ) },
	{ value: 'isometric', label: __( 'Isometric', 'kubio' ) },
	{ value: 'line-art', label: __( 'Line Art', 'kubio' ) },
	{ value: 'low-poly', label: __( 'Low Poly', 'kubio' ) },
	{ value: 'modeling-compound', label: __( 'Modeling Compound', 'kubio' ) },
	{ value: 'neon-punk', label: __( 'Neon Punk', 'kubio' ) },
	{ value: 'origami', label: __( 'Origami', 'kubio' ) },
	{ value: 'photographic', label: __( 'Photographic', 'kubio' ) },
	{ value: 'pixel-art', label: __( 'Pixel Art', 'kubio' ) },
	{ value: 'tile-texture', label: __( 'Tile Texture', 'kubio' ) },
];

const getImageTypes = () => {
	return getBackendData( 'aiSDImageTypes', {} );
};

const getImageStyles = () => {
	return getBackendData( 'aiSDImageStyles', {} );
};

const imageFormats = [
	{ value: 'png', label: 'PNG' },
	{ value: 'jpg', label: 'JPG' },
];

const aspectRatioOptions = [
	{
		label: __( 'Square (1024x1024)', 'kubio' ),
		value: '1024x1024',
	},
	{
		label: __( 'Landscape (1152x896)', 'kubio' ),
		value: '1152x896',
	},
	{
		label: __( 'Wide Landscape (1216x832)', 'kubio' ),
		value: '1216x832',
	},
	{
		label: __( 'Panoramic (1344x768)', 'kubio' ),
		value: '1344x768',
	},
	{
		label: __( 'Tall portrait (768x1344)', 'kubio' ),
		value: '768x1344',
	},
	{
		label: __( 'Portrait (832x1216)', 'kubio' ),
		value: '832x1216',
	},
	{
		label: __( 'Compact portrait (896x1152)', 'kubio' ),
		value: '896x1152',
	},
];

export {
	imageStyles,
	imageFormats,
	aspectRatioOptions,
	MIN_NUM_OF_IMAGES,
	MAX_NUM_OF_IMAGES,
	getImageTypes,
	getImageStyles,
};
