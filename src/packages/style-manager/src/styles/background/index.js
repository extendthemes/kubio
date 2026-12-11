import { LodashBasic } from '../../core/lodash-basic';
import { types } from '../../types';
import { BackgroundImage, defaultValue as imageDefault } from './image';
import {
	computeOverlayShapeStyle,
	overlayDefaultValue as overlayDefault,
	ShapesValues,
} from './overlay';
import { defaultValue as slideShowDefault } from './slideshow';
import { defaultValue as videoDefault } from './video';
import { withLayers, noiseImage, layerStyle } from './layers';

const BackgroundTypesEnum = types.enums.backgroundTypes;

// what keeps its own color inside a text clipped to its background ( a nested rule, as typography's holders ); twin of
// Background::CLIP_OWN_COLOR_SELECTOR ( PHP )
const CLIP_OWN_COLOR_SELECTOR =
	'& a, & mark, & .has-inline-color, & span[style*="color"]';
// the animated headline's pieces that move (the words, or the letters where the effect moves letters) and their box;
// Background::CLIP_ANIMATED_SELECTOR and CLIP_ANIMATED_BOX_SELECTOR ( PHP )
const CLIP_ANIMATED_SELECTOR =
	'& .ah-headline:not(.letters) .ah-words-wrapper b, & .ah-headline.letters:not(.rotate-2) .ah-words-wrapper i, & .ah-headline.rotate-2 .ah-words-wrapper em';
const CLIP_ANIMATED_BOX_SELECTOR = '& .ah-words-wrapper';

const defaultValue = {
	...types.props.background.default,
	image: imageDefault,
	video: videoDefault,
	overlay: overlayDefault,
	slideshow: slideShowDefault,
};

const getBackgroundNoneCss = ( colorIsSet ) => {
	const computedStyle = {};
	if ( ! colorIsSet ) {
		computedStyle.backgroundColor = 'unset';
	}
	computedStyle.backgroundImage = 'none';

	return computedStyle;
};

export {
	withLayers,
	noiseImage,
	layerStyle,
	BackgroundTypesEnum,
	computeOverlayShapeStyle,
	overlayDefault as overlayDefaultValue,
	ShapesValues,
	BackgroundImage,
	defaultValue,
	imageDefault,
	videoDefault,
	overlayDefault,
	slideShowDefault,
};

export default {
	name: 'background',
	parser( value ) {
		const unsetColorOnEmpty = false;
		//merge no array but ignore the image array(just merge the image array normally)
		const background = LodashBasic.mergeWith(
			{},
			{ ...defaultValue, type: '' },
			value,
			( objValue, srcValue ) => {
				if (
					LodashBasic.isArray( objValue ) &&
					LodashBasic.isArray( srcValue ) &&
					//the background image is an array, skip it
					! LodashBasic.get( objValue, '[0].attachment' ) &&
					srcValue.length
				) {
					return srcValue;
				}
			}
		);

		let style = {};
		let colorIsSet = false;
		if ( background.color ) {
			style.backgroundColor = background.color;
			colorIsSet = true;
		}

		if (
			! unsetColorOnEmpty &&
			! colorIsSet &&
			background.type !== BackgroundTypesEnum.GRADIENT
		) {
			colorIsSet = true;
		}

		switch ( background.type ) {
			case BackgroundTypesEnum.IMAGE:
			case BackgroundTypesEnum.GRADIENT:
				{
					//add source to image object directly, to be compatible with multiple backgrounds in the feature//
					const image = LodashBasic.merge(
						{ source: { type: background.type } },
						background.image[ 0 ]
					);
					style = LodashBasic.merge(
						style,
						new BackgroundImage( image ).toStyle()
					);
				}
				break;
			case BackgroundTypesEnum.NONE:
				style = LodashBasic.merge(
					style,
					getBackgroundNoneCss( colorIsSet )
				);
				break;
		}

		// layers over the background: image[1..], drawn over the main image (the first above the rest). Not under None:
		// no background at all: choosing None drops the layers; ones saved before that are not drawn
		const images = background.image;
		const drawsLayers = [
			BackgroundTypesEnum.IMAGE,
			BackgroundTypesEnum.GRADIENT,
		].includes( background.type );
		if ( drawsLayers && Array.isArray( images ) && images.length > 1 ) {
			style = withLayers( style, images.slice( 1 ) );
		}

		// gradient text: the background (a gradient or a picture) drawn only through the element's letters. Only with a
		// background image, so the text never turns transparent with nothing behind it. Twin of Background.php.
		if (
			background.clip === 'text' &&
			[
				BackgroundTypesEnum.IMAGE,
				BackgroundTypesEnum.GRADIENT,
			].includes( background.type )
		) {
			style[ '-webkit-background-clip' ] = 'text';
			style.backgroundClip = 'text';
			style[ '-webkit-text-fill-color' ] = 'transparent';
			// the transparent fill is inherited: a link or a word given its own color inside the text ( the editor's
			// inline color, a mark ) was drawn transparent too and vanished. They draw their own color instead ( a word
			// with a background color of its own too: its background is painted over the clipped one and hid it ).
			style[ CLIP_OWN_COLOR_SELECTOR ] = {
				'-webkit-text-fill-color': 'currentColor',
			};
			// a heading's rotating words: a text's clip draws every letter inside it flat (its pieces' transforms,
			// opacity and overflow left out: the words leaving stayed over the ones coming, Clip never cut its word )
			// — the pieces that move draw the background themselves, clipped to their own letters, and
			// the words' box is a layer of its own, which the heading's clip leaves out. Twin of Background.php
			const piece = {};
			Object.keys( style ).forEach( ( key ) => {
				if (
					key.startsWith( 'background' ) &&
					key !== 'backgroundClip'
				) {
					piece[ key ] = style[ key ];
				}
			} );
			style[ CLIP_ANIMATED_SELECTOR ] = {
				...piece,
				'-webkit-background-clip': 'text',
				backgroundClip: 'text',
				'-webkit-text-fill-color': 'transparent',
			};
			style[ CLIP_ANIMATED_BOX_SELECTOR ] = { willChange: 'transform' };
		}

		return style;
	},
	default: defaultValue,
};
