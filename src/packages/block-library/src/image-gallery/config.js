import { addProTagToItems } from '@kubio/pro';
import { getIsRequiredForCompatibility } from '@kubio/utils';

import { __ } from '@wordpress/i18n';

const ALLOWED_MEDIA_TYPES = [ 'image' ];

const imageSizeValues = {
	thumbnail: 'thumbnail',
	medium: 'medium',
	large: 'large',
	full: 'full',
	fullhd: 'kubio-fullhd',
};

const imageSizeOptions = [
	{ value: imageSizeValues.thumbnail, label: __( 'Thumbnail', 'kubio' ) },
	{ value: imageSizeValues.medium, label: __( 'Medium', 'kubio' ) },
	{ value: imageSizeValues.large, label: __( 'Large', 'kubio' ) },
	{ value: imageSizeValues.full, label: __( 'Original size', 'kubio' ) },
	{ value: imageSizeValues.fullhd, label: __( 'Full HD', 'kubio' ) },
];

const imagePlaceholderSizeOptions = [
	{ value: imageSizeValues.full, label: __( 'Original size', 'kubio' ) },
];

const clickTypeValues = {
	none: 'none',
	lightbox: 'lightbox',
	media: 'media',
	link: 'link',
};

const clickTypeOptionsFreeValues = [ clickTypeValues.none ];

let clickTypeOptions = [
	{ value: clickTypeValues.none, label: __( 'None', 'kubio' ) },
	{ value: clickTypeValues.lightbox, label: __( 'Lightbox', 'kubio' ) },
	{ value: clickTypeValues.media, label: __( 'Link to media', 'kubio' ) },
	{
		value: clickTypeValues.link,
		label: __( 'Link to attachment page', 'kubio' ),
	},
];

if ( ! getIsRequiredForCompatibility() ) {
	clickTypeOptions = addProTagToItems(
		clickTypeOptions,
		clickTypeOptionsFreeValues
	);
}

const captionPositionValues = {
	below: 'below',
	over: 'over',
	over_on_hover: 'over_on_hover',
};

const captionPositionOptions = [
	{
		value: captionPositionValues.below,
		label: __( 'Below image', 'kubio' ),
	},
	{ value: captionPositionValues.over, label: __( 'Over image', 'kubio' ) },
	{
		value: captionPositionValues.over_on_hover,
		label: __( 'Over image on hover', 'kubio' ),
	},
];

const captionVerticalAlignValues = {
	top: 'top',
	middle: 'center',
	bottom: 'bottom',
};

const captionVerticalAlignOptions = [
	{ value: captionVerticalAlignValues.top, label: __( 'Top', 'kubio' ) },
	{
		value: captionVerticalAlignValues.middle,
		label: __( 'Middle', 'kubio' ),
	},
	{
		value: captionVerticalAlignValues.bottom,
		label: __( 'Bottom', 'kubio' ),
	},
];

const hoverEffectValues = {
	blur: 'blur',
	zoom: 'zoom',
	fadeIn: 'fadeIn',
	fadeOut: 'fadeOut',
	glow: 'glow',
	color: 'color',
	grayscale: 'grayscale',
	addOverlay: 'addOverlay',
	removeOverlay: 'removeOverlay',
};

let hoverEffectOptions = [
	{ value: hoverEffectValues.blur, label: __( 'Blur', 'kubio' ) },
	{ value: hoverEffectValues.zoom, label: __( 'Zoom', 'kubio' ) },
	{ value: hoverEffectValues.fadeIn, label: __( 'Fade In', 'kubio' ) },
	{ value: hoverEffectValues.fadeOut, label: __( 'Fade Out', 'kubio' ) },
	{ value: hoverEffectValues.glow, label: __( 'Glow', 'kubio' ) },
	{ value: hoverEffectValues.color, label: __( 'Color', 'kubio' ) },
	{ value: hoverEffectValues.grayscale, label: __( 'Grayscale', 'kubio' ) },
	{
		value: hoverEffectValues.addOverlay,
		label: __( 'Add Overlay', 'kubio' ),
	},
	{
		value: hoverEffectValues.removeOverlay,
		label: __( 'Remove Overlay', 'kubio' ),
	},
];

// hoverEffectOptions = addProTagToItems(hoverEffectOptions, [hoverEffectValues.blur])

export {
	ALLOWED_MEDIA_TYPES,
	imageSizeValues,
	imageSizeOptions,
	imagePlaceholderSizeOptions,
	clickTypeValues,
	clickTypeOptions,
	captionPositionValues,
	captionPositionOptions,
	captionVerticalAlignValues,
	captionVerticalAlignOptions,
	hoverEffectOptions,
	hoverEffectValues,
};
