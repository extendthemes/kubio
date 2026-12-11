import {
	useActiveMedia,
	useDataHelperDefaultOptionsContext,
} from '@kubio/core';
import { defaultAssetURL } from '@kubio/utils';
import { TEXT_BLOCKS } from '../../style-controls/background-control/constants';

// a gradient from the color scheme: what the text gets when Gradient is picked and it had none
export const DEFAULT_TEXT_GRADIENT =
	'linear-gradient(90deg, rgba(var(--kubio-color-1),1) 0%, rgba(var(--kubio-color-2),1) 100%)';

// the image the text gets when Image is picked and the block had none: the default background image
const DEFAULT_TEXT_IMAGE = () => defaultAssetURL( 'background-image-1.jpg' );

/**
 * Gradient or image text for the Text color popover: the block's background ( a gradient or an image ) drawn only
 * through its letters ( background-clip: text, the engine's `background.clip`, as Clip to text in the Background
 * panel ). Only the blocks that are words ( TEXT_BLOCKS ) and the whole text ( not a selection ). Null when the block
 * can't have it.
 *
 * @param {Object}  props
 * @param {Object}  props.dataHelper      the block's data helper
 * @param {boolean} props.enabled         false for a selection ( inline formats )
 * @param {string}  props.styledComponent the element that holds the text ( e.g. the copyright's container ), the
 *                                        default element when not set
 * @return {Object|null} { mode, active, gradient, image, setGradient, setImage, setSolid, resetFill }
 */
export const useGradientText = ( {
	dataHelper,
	enabled = true,
	styledComponent,
} ) => {
	const { defaultOptions: contextOptions = {} } =
		useDataHelperDefaultOptionsContext() || {};
	const defaultOptions = styledComponent
		? { ...contextOptions, styledComponent }
		: contextOptions;
	const media = useActiveMedia();
	const blockName = dataHelper?.block?.name;
	if ( ! enabled || ! dataHelper || ! TEXT_BLOCKS.has( blockName ) ) {
		return null;
	}
	const read = ( path, fallback ) =>
		dataHelper.getStyle( path, fallback, defaultOptions );
	const type = read( 'background.type', 'none' );
	const clipped = read( 'background.clip', '' ) === 'text';
	const mode =
		clipped && ( type === 'gradient' || type === 'image' ) ? type : 'solid';
	const gradient = read( 'background.image.0.source.gradient', '' );
	// the gradient's whole source: a composed one keeps its pattern there ( its settings edit it ), as the background's
	const gradientSource = read( 'background.image.0.source', {} );
	const image = {
		url: read( 'background.image.0.source.url', '' ),
		focalPoint: read( 'background.image.0.position', { x: 50, y: 50 } ),
	};

	// the background's first image ( image[0] is the background, the layers after it stay ) with `source` changed,
	// drawn through the letters
	const setBackground = ( nextType, source, extra = {} ) => {
		const images = [ ...( read( 'background.image', [] ) || [] ) ];
		images[ 0 ] = {
			...( images[ 0 ] || {} ),
			...extra,
			source: { ...( images[ 0 ]?.source || {} ), ...source },
		};
		dataHelper.group( () => {
			dataHelper.setStyle( 'background.type', nextType, defaultOptions );
			dataHelper.setStyle( 'background.image', images, defaultOptions );
			dataHelper.setStyle( 'background.clip', 'text', defaultOptions );
		} );
	};

	const setGradient = ( nextGradient ) =>
		setBackground( 'gradient', {
			type: 'gradient',
			gradient: nextGradient,
		} );

	// a gradient's whole source ( ComposedGradientControl: { type, gradient, pattern }, the pattern null for a simple one )
	const setGradientSource = ( nextSource ) =>
		setBackground( 'gradient', { ...nextSource, type: 'gradient' } );

	// an image across the text: { url, focalPoint } ( the media picker's value ), the focal point as its position
	const setImage = ( { url, focalPoint } = {} ) =>
		setBackground(
			'image',
			{ type: 'image', url: url || image.url || DEFAULT_TEXT_IMAGE() },
			focalPoint ? { position: focalPoint } : {}
		);

	// back to a solid color: no background through the letters ( the gradient or image stays in the data for a next
	// time )
	const setSolid = () => {
		dataHelper.group( () => {
			dataHelper.unsetStyle(
				'background.clip',
				undefined,
				defaultOptions
			);
			dataHelper.setStyle( 'background.type', 'none', defaultOptions );
		} );
	};

	// the reset's part for the fill: on desktop back to solid; on a tablet or a phone the device's own fill dropped, so it
	// draws the desktop's again ( a gradient or an image through the letters, or the color ). setSolid there wrote "none"
	// on the device: the desktop's gradient gave way to a transparent color, the text gone
	const resetFill = () => {
		if ( media && media !== 'desktop' ) {
			dataHelper.group( () => {
				for ( const path of [
					'background.type',
					'background.image',
					'background.clip',
				] ) {
					dataHelper.unsetStyle( path, undefined, defaultOptions );
				}
			} );
			return;
		}
		if ( mode !== 'solid' ) {
			setSolid();
		}
	};

	return {
		mode,
		active: mode !== 'solid',
		gradient,
		source: gradientSource,
		image,
		setGradient,
		setGradientSource,
		setImage,
		setSolid,
		resetFill,
	};
};

// an image url out of a css `url(...)`
const urlOf = ( backgroundImage = '' ) =>
	backgroundImage.match( /url\(\s*['"]?([^'")]+)['"]?\s*\)/ )?.[ 1 ] || '';

/**
 * Gradient or image text on a selection: the text color format's own `background-image`, drawn through the letters by
 * the `.kubio-has-inline-color[style*="background-image"]` rule ( block-library's _general.scss ). The same shape as
 * useGradientText, `inline` set ( it is not the block's background ).
 *
 * @param {Object}   props
 * @param {Object}   props.value    the format's css ( { color, 'background-image' } )
 * @param {Function} props.onChange ( css ) => void
 * @param {Function} props.onRemove ( properties ) => void
 * @return {Object} { mode, active, inline, gradient, image, setGradient, setImage, setSolid }
 */
export const inlineTextFill = ( { value = {}, onChange, onRemove } ) => {
	const backgroundImage = value?.[ 'background-image' ] || '';
	let mode = 'solid';
	if ( /gradient\(/.test( backgroundImage ) ) {
		mode = 'gradient';
	} else if ( /url\(/.test( backgroundImage ) ) {
		mode = 'image';
	}
	return {
		mode,
		active: mode !== 'solid',
		inline: true,
		gradient: mode === 'gradient' ? backgroundImage : '',
		image: { url: urlOf( backgroundImage ), focalPoint: { x: 50, y: 50 } },
		setGradient: ( gradient ) =>
			onChange( { ...value, 'background-image': gradient } ),
		setImage: ( { url } = {} ) =>
			onChange( {
				...value,
				'background-image': `url('${
					url || urlOf( backgroundImage ) || DEFAULT_TEXT_IMAGE()
				}')`,
			} ),
		setSolid: () => onRemove( [ 'background-image' ] ),
	};
};
