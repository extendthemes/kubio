import {
	GradientIcon,
	ImageIcon,
	NoneIcon,
	SlideshowIcon,
	VideoIcon,
} from '@kubio/icons';
import { BackgroundParserUtils, types } from '@kubio/style-manager';
import { __ } from '@wordpress/i18n';
import { each, isObject, isString, map } from 'lodash';
import isEqual from 'react-fast-compare';

const BackgroundTypesEnum = types.props.background.enums.types;

let BackgroundTypesOptions = [
	{
		label: __( 'Image', 'kubio' ),
		value: BackgroundTypesEnum.IMAGE,
		icon: ImageIcon,
	},
	{
		label: __( 'Gradient', 'kubio' ),
		value: BackgroundTypesEnum.GRADIENT,
		icon: GradientIcon,
	},
	{
		label: __( 'Video', 'kubio' ),
		value: BackgroundTypesEnum.VIDEO,
		icon: VideoIcon,
	},
	{
		label: __( 'Slideshow', 'kubio' ),
		value: BackgroundTypesEnum.SLIDESHOW,
		icon: SlideshowIcon,
	},
	{
		label: __( 'None', 'kubio' ),
		value: BackgroundTypesEnum.NONE,
		icon: NoneIcon,
	},
];
const videoTypes = [
	{ value: 'internal', label: __( 'Self hosted', 'kubio' ) },
	{ value: 'external', label: __( 'External', 'kubio' ) },
];
BackgroundTypesOptions = map( BackgroundTypesOptions, ( type ) => {
	return {
		...type,
		tooltip: type.label,
	};
} );

const OverlayShapesValues = types.enums.shapes;

const OverlayDefault = types.props.background.overlay.default;

const ImageProperties = {
	position: [
		{ label: __( 'Top Left', 'kubio' ), value: 'top left' },
		{ label: __( 'Top Center', 'kubio' ), value: 'top center' },
		{ label: __( 'Top Right', 'kubio' ), value: 'top right' },
		{ label: __( 'Center Left', 'kubio' ), value: 'center left' },
		{ label: __( 'Center Center', 'kubio' ), value: 'center center' },
		{ label: __( 'Center Right', 'kubio' ), value: 'center right' },
		{ label: __( 'Bottom Left', 'kubio' ), value: 'bottom left' },
		{ label: __( 'Bottom Center', 'kubio' ), value: 'bottom center' },
		{ label: __( 'Bottom Right', 'kubio' ), value: 'bottom right' },
		{ label: __( 'Custom', 'kubio' ), value: 'custom' },
	],
	attachment: [
		{ label: __( 'Scroll', 'kubio' ), value: 'scroll' },
		{ label: __( 'Fixed', 'kubio' ), value: 'fixed' },
	],
	repeat: [
		{ label: __( 'No Repeat', 'kubio' ), value: 'no-repeat' },
		{ label: __( 'Repeat', 'kubio' ), value: 'repeat' },
		{ label: __( 'Repeat X', 'kubio' ), value: 'repeat-x' },
		{ label: __( 'Repeat Y', 'kubio' ), value: 'repeat-y' },
	],
	size: [
		{ label: __( 'Auto', 'kubio' ), value: 'auto' },
		// translators: CSS background-size option "cover": the image is scaled to cover the whole area ( may be cropped ), not a book or banner cover
		{ label: __( 'Cover', 'kubio' ), value: 'cover' },
		// translators: CSS background-size option "contain": the image is scaled to fit inside the area without cropping
		{ label: __( 'Contain', 'kubio' ), value: 'contain' },
		{ label: __( 'Custom', 'kubio' ), value: 'custom' },
	],
};

const ImagePositionMap = {
	'top left': { x: 0, y: 0 },
	'top center': { x: 50, y: 0 },
	'top right': { x: 100, y: 0 },
	'center left': { x: 0, y: 50 },
	'center center': { x: 50, y: 50 },
	'center right': { x: 100, y: 50 },
	'bottom left': { x: 0, y: 100 },
	'bottom center': { x: 50, y: 100 },
	'bottom right': { x: 100, y: 100 },
};
const ImageDefault = BackgroundParserUtils.imageDefault;
const VideoDefault = BackgroundParserUtils.videoDefault;
const SlideShowDefault = BackgroundParserUtils.slideShowDefault;

const DefaultValue = BackgroundParserUtils.defaultValue;

// a custom position's side takes a unit ( background-position: a length or a % ), kept as `xUnit` / `yUnit` next to
// x and y; `%` when there is none ( the focal point's and the presets' )
const positionUnitOf = ( position, side ) =>
	( isObject( position ) && position[ `${ side }Unit` ] ) || '%';
const positionHasUnits = ( position ) =>
	isObject( position ) && ( 'xUnit' in position || 'yUnit' in position );
// a position as the presets are written ( x and y only ) when both its sides are in %
const plainPosition = ( position ) =>
	isObject( position ) &&
	positionUnitOf( position, 'x' ) === '%' &&
	positionUnitOf( position, 'y' ) === '%'
		? { x: position.x, y: position.y }
		: position;

// the units of a background's custom position and size: the most used of the lengths background-position /
// background-size take, and their sliders' ends
const BG_LENGTH_UNITS = [ 'px', '%' ].map( ( unit ) => ( {
	label: unit,
	value: unit,
} ) );
const BG_LENGTH_MAX = { px: 1000, '%': 100 };

const imagePositionToShorthand = ( value ) => {
	let result = value;

	if ( isString( result ) ) {
		return result;
	}

	each( ImagePositionMap, ( mapValue, mapKey ) => {
		if ( isEqual( plainPosition( value ), mapValue ) ) {
			result = mapKey;
			// break loop
			return false;
		}
	} );

	return result;
};

const overlayShapes = [
	{
		label: __( 'None', 'kubio' ),
		value: OverlayShapesValues.NONE,
		isTile: false,
	},

	// new shapes

	{
		label: __( 'Doodle', 'kubio' ),
		value: OverlayShapesValues.DOODLE,
		isTile: false,
	},

	{
		label: __( 'Falling stars', 'kubio' ),
		value: OverlayShapesValues.FALLING_STARS,
		isTile: false,
	},

	{
		// translators: a film grain ( noise ) texture over the background, not cereal
		label: __( 'Grain', 'kubio' ),
		value: OverlayShapesValues.GRAIN,
		isTile: false,
	},

	{
		label: __( 'Polygons', 'kubio' ),
		value: OverlayShapesValues.POLY1,
		isTile: false,
	},

	{
		label: __( 'Polylines', 'kubio' ),
		value: OverlayShapesValues.POLY2,
		isTile: false,
	},

	{
		label: __( 'Wavy lines', 'kubio' ),
		value: OverlayShapesValues.WAVY_LINES,
		isTile: false,
	},

	/// old shapes

	{
		label: __( 'Big circles', 'kubio' ),
		value: OverlayShapesValues.CIRCLES,
		isTile: false,
	},
	{
		label: __( 'Middle line', 'kubio' ),
		value: OverlayShapesValues.DEGREE_STRIPES,
		isTile: false,
	},
	{
		label: __( 'Rounded triangle', 'kubio' ),
		value: OverlayShapesValues.ROUNDED_SQUARE_BLUE,
		isTile: false,
	},
	{
		label: __( 'Multiple rounded triangles', 'kubio' ),
		value: OverlayShapesValues.MANY_ROUNDED_SQUARE_BLUE,
		isTile: false,
	},
	{
		label: __( 'Semicircles', 'kubio' ),
		value: OverlayShapesValues.TWO_CIRCLES,
		isTile: false,
	},
	{
		label: __( 'Overlapping circles', 'kubio' ),
		value: OverlayShapesValues.CIRCLES_TWO,
		isTile: false,
	},
	{
		label: __( 'Intersecting circles', 'kubio' ),
		value: OverlayShapesValues.CIRCLES_THREE,
		isTile: false,
	},
	{
		label: __( 'Gradient circles', 'kubio' ),
		value: OverlayShapesValues.CIRCLES_GRADIENT,
		isTile: false,
	},
	{
		label: __( 'White gradient circles', 'kubio' ),
		value: OverlayShapesValues.CIRCLES_WHITE_GRADIENT,
		isTile: false,
	},
	{
		label: __( 'Waves', 'kubio' ),
		value: OverlayShapesValues.WAVES,
		isTile: false,
	},
	{
		label: __( 'Inverted waves', 'kubio' ),
		value: OverlayShapesValues.WAVES_INVERTED,
		isTile: false,
	},
	{
		label: __( 'Dots', 'kubio' ),
		value: OverlayShapesValues.DOTS,
		isTile: true,
	},
	{
		label: __( 'Left tilted lines', 'kubio' ),
		value: OverlayShapesValues.LEFT_TILTED_LINES,
		isTile: true,
	},
	{
		label: __( 'Right tilted lines', 'kubio' ),
		value: OverlayShapesValues.RIGHT_TILTED_LINES,
		isTile: true,
	},
	{
		label: __( 'Right tilted strips', 'kubio' ),
		value: OverlayShapesValues.RIGHT_TILTED_STRIPES,
		isTile: false,
	},
];

const FiltersPreset = {
	// sections, rows and columns ( the hero adds its own, hero/elements.js )
	CONTAINER: {
		background: {
			types: [
				'none',
				'image',
				'gradient',
			],
		},
	},
	MARGINLESS_SPACING: {
		supportsMargin: false,
	},
};
// In case of modify, throw error.
Object.freeze( FiltersPreset.CONTAINER );
Object.freeze( FiltersPreset.CONTAINER.background );
Object.freeze( FiltersPreset.CONTAINER.background.types );

// blocks whose background can show through their letters ( gradient text ): the ones that are words
const TEXT_BLOCKS = new Set( [
	'kubio/heading',
	'kubio/text',
	'kubio/copyright',
	'kubio/page-title',
	'kubio/post-title',
	'kubio/post-excerpt',
	'kubio/post-author-name',
	'kubio/post-author-bio',
] );

export {
	TEXT_BLOCKS,
	BackgroundTypesEnum,
	BackgroundTypesOptions,
	OverlayDefault,
	DefaultValue,
	ImageDefault,
	VideoDefault,
	SlideShowDefault,
	OverlayShapesValues,
	overlayShapes,
	ImageProperties,
	ImagePositionMap,
	imagePositionToShorthand,
	positionUnitOf,
	positionHasUnits,
	plainPosition,
	BG_LENGTH_UNITS,
	BG_LENGTH_MAX,
	videoTypes,
	FiltersPreset,
};
