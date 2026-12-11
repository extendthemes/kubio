import { LodashBasic, Media, ParserUtils, types } from '@kubio/style-manager';
import { createHigherOrderComponent } from '@wordpress/compose';
import { memo, useMemo } from '@wordpress/element';
import classnames from 'classnames';
import { get, has, isEmpty } from 'lodash';
import { useKubioBlockContext } from '../../../context';
import { useDeepMemo } from '../../../hooks';
import { getBlockDefaultElement } from '../../../utils';
import { BackgroundImage } from './image';
import { BackgroundOverlay } from './overlay';
import { BackgroundPattern } from './pattern';
import { BackgroundSlideshow } from './slideshow';
import { BackgroundVideo } from './video';
import tinycolor from 'tinycolor2';

const { mediasById } = Media;
const BackgroundTypesEnum = types.props.background.enums.types;

const backgroundOnMediaClass = ( media ) => {
	const className = ParserUtils.composeClassForMedia(
		media,
		'',
		'background-layer-media-container',
		true
	);
	return [ 'background-layer', className ];
};
const backgroundsByType = {
	[ BackgroundTypesEnum.VIDEO ]: BackgroundVideo,
	[ BackgroundTypesEnum.SLIDESHOW ]: BackgroundSlideshow,
	[ BackgroundTypesEnum.IMAGE ]: BackgroundImage,
};

const backgroundLayerIsEnabled = ( background ) => {
	switch ( background.type ) {
		case 'image':
			const bgImage = LodashBasic.get( background, 'image.0', {} );
			return (
				bgImage.useParallax ||
				bgImage.useFeaturedImage ||
				bgImage.forceBackgroundLayer
			);
		default:
			return true;
	}
};
const BackgroundOnMedia = memo( ( { media, value } ) => {
	let BackgroundComponent = backgroundsByType[ value.type ];
	if ( ! backgroundLayerIsEnabled( value ) ) {
		BackgroundComponent = null;
	}

	return (
		<div className={ classnames( backgroundOnMediaClass( media ) ) }>
			<BackgroundOverlay value={ value.overlay } />
			<BackgroundPattern value={ value.pattern } />
			{ BackgroundComponent && (
				<BackgroundComponent value={ value[ value.type ] } />
			) }
		</div>
	);
} );
const BackgroundWrapper = memo( ( { backgroundByMedia } ) => {
	return (
		<div className="background-wrapper">
			{ Object.keys( mediasById ).map( ( media ) => {
				return (
					backgroundByMedia[ media ] && (
						<BackgroundOnMedia
							key={ media }
							media={ media }
							value={ backgroundByMedia[ media ] }
						/>
					)
				);
			} ) }
		</div>
	);
} );

const hasColor = ( color = '' ) => {
	// if color is rgba(var(--color-variable), alpha) we need to extract only the alpha part
	if ( color.startsWith( 'rgba(' ) && color.includes( 'var(--' ) ) {
		const alphaPart = color
			.substring( color.lastIndexOf( ',' ) + 1, color.length - 1 )
			.trim();
		const alpha = parseFloat( alphaPart );
		if ( isNaN( alpha ) || alpha !== 0 ) {
			return true;
		}
	} else {
		const colorObj = tinycolor( color );
		if ( colorObj.isValid() && colorObj.getAlpha() > 0 ) {
			return true;
		}
	}

	return false;
};

const hasBackgroundInCurrentMedia = ( { backgroundByMedia, currentMedia } ) => {
	if ( ! has( backgroundByMedia, currentMedia ) ) {
		return false;
	}

	const bgObj = backgroundByMedia[ currentMedia ];
	if ( isEmpty( bgObj ) ) {
		return false;
	}

	const type = get( bgObj, 'type', 'none' );

	switch ( type ) {
		case BackgroundTypesEnum.GRADIENT:
		case BackgroundTypesEnum.IMAGE:
		case BackgroundTypesEnum.SLIDESHOW:
		case BackgroundTypesEnum.VIDEO:
			return true;
		case BackgroundTypesEnum.NONE:
		default:
			const color = get( bgObj, 'color', '' );
			return hasColor( color );
	}
};

const withBackground = () => {
	return createHigherOrderComponent(
		( WrappedComponent ) => ( ownProps ) => {
			const { name } = ownProps;
			const { dataHelper } = useKubioBlockContext();
			const styledComponent = getBlockDefaultElement( name )?.name;
			const currentBackgroundByMedia = dataHelper.getStyleByMedia(
				'background',
				{},
				{
					styledComponent,
				}
			);
			// the same object while the values are the same ( getStyleByMedia builds a new one on each call, so the
			// memo of the background layers never held: every block render rendered its backgrounds again )
			const backgroundByMedia = useDeepMemo(
				() => currentBackgroundByMedia,
				[ currentBackgroundByMedia ]
			);
			const Background = useMemo(
				() => (
					<BackgroundWrapper
						backgroundByMedia={ backgroundByMedia }
					/>
				),
				[ backgroundByMedia ]
			);

			const hasBg = hasBackgroundInCurrentMedia( {
				backgroundByMedia,
				currentMedia: dataHelper.defaultOptionsFromContext.media,
			} );

			return (
				<>
					<WrappedComponent
						{ ...ownProps }
						hasBackgroundInCurrentMedia={ hasBg }
						Background={ Background }
					/>
				</>
			);
		},
		'withBackground'
	);
};
export { BackgroundOverlay, BackgroundWrapper, withBackground };
