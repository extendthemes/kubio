import {
	BackgroundImage as BackgroundImageParser,
	BackgroundParserUtils,
	LodashBasic,
} from '@kubio/style-manager';
import { useSelect } from '@wordpress/data';
import {
	useCallback,
	useLayoutEffect,
	useMemo,
	useRef,
} from '@wordpress/element';
import classnames from 'classnames';
import { useDeepMemo } from '../../../hooks';
import { useJSComponentProps } from '../../../hooks/use-js-component';
import { useFrontEndComponent } from '../../use-frontend-component';

const BackgroundImage = ( { value } ) => {
	const ref = useRef();

	const mergedValue = useDeepMemo(
		() =>
			LodashBasic.merge( [], BackgroundParserUtils.imageDefault, value ),
		[ value ]
	);

	const getValue = useCallback(
		( path ) => {
			return LodashBasic.get( mergedValue, path );
		},
		[ mergedValue ]
	);

	const isUsingParallaxScript = getValue( '0.useParallax' );
	const isUsingFeaturedImage = getValue( '0.useFeaturedImage' );
	const isForcingBackgroundLayer = getValue( '0.forceBackgroundLayer' );

	const featuredImageUrl = useSelect( ( select ) => {
		if ( isUsingFeaturedImage ) {
			const featuredImageId =
				select( 'core/editor' ).getEditedPostAttribute(
					'featured_media'
				);

			let featuredImageData = null;
			if ( parseInt( featuredImageId ) ) {
				featuredImageData = select( 'core' ).getEntityRecord(
					'postType',
					'attachment',
					featuredImageId
				);
				featuredImageData = LodashBasic.get(
					featuredImageData,
					'source_url'
				);
			}

			return featuredImageData;
		}

		return '';
	} );

	const staticImage = getValue( '0.source.url' );

	const url = useMemo( () => {
		if ( isUsingFeaturedImage && featuredImageUrl ) {
			return featuredImageUrl;
		}

		return staticImage;
	}, [ featuredImageUrl, staticImage, isUsingFeaturedImage ] );

	const className = useMemo( () => {
		const classList = [ 'background-layer' ];
		if ( isUsingParallaxScript ) {
			classList.push( 'paraxify' );
		}
		if ( isForcingBackgroundLayer ) {
			classList.push( 'forceBackgroundLayer' );
		}

		return classList;
	}, [ isForcingBackgroundLayer, isUsingParallaxScript ] );

	const { getFrontendComponentFunction } = useFrontEndComponent( {
		ref,
		componentName: 'parallax',
	} );

	const restart = getFrontendComponentFunction( 'restart', 10 );

	// as PHP's BackgroundImage: the image with its size, position and repeat, the featured image ( when the post has
	// one ) only swapping the url; the parallax script takes the url alone
	const imageLayerStyle = useMemo( () => {
		if ( isUsingParallaxScript ) {
			return { backgroundImage: `url(${ url })` };
		}
		let style = new BackgroundImageParser( getValue( '0' ) ).toStyle();
		if ( isUsingFeaturedImage && featuredImageUrl ) {
			style.backgroundImage = `url(${ featuredImageUrl })`;
		}
		// the layers over the image (image[1..]), as a block's own background draws them — a slide's background is this
		// element, which drew its first image alone ( PHP's BackgroundImage::wrapperComputedStyle)
		if ( Array.isArray( mergedValue ) && mergedValue.length > 1 ) {
			style = BackgroundParserUtils.withLayers(
				style,
				mergedValue.slice( 1 )
			);
		}
		return style;
	}, [
		getValue,
		isUsingFeaturedImage,
		featuredImageUrl,
		url,
		isUsingParallaxScript,
		mergedValue,
	] );

	// with parallax the layers over the image (image[1..]) get an element of their own, over the moving picture: the
	// block's own background draws them too, but the parallax image covers it
	const parallaxLayersStyle = useMemo( () => {
		if (
			! isUsingParallaxScript ||
			! Array.isArray( mergedValue ) ||
			mergedValue.length < 2
		) {
			return null;
		}
		const style = BackgroundParserUtils.withLayers(
			{},
			mergedValue.slice( 1 )
		);
		return style.backgroundImage ? style : null;
	}, [ isUsingParallaxScript, mergedValue ] );

	useLayoutEffect( () => {
		if ( isUsingParallaxScript ) {
			restart();
		}
	}, [ imageLayerStyle, isUsingParallaxScript, restart ] );

	const jsComponentProps = useJSComponentProps( 'parallax', {
		enabled: isUsingParallaxScript,
	} );

	return (
		<>
			<div
				ref={ ref }
				style={ imageLayerStyle }
				className={ classnames( className ) }
				{ ...jsComponentProps }
			/>
			{ parallaxLayersStyle && (
				<div
					style={ parallaxLayersStyle }
					className="background-layer kubio-parallax-layers"
				/>
			) }
		</>
	);
};

export { BackgroundImage };
