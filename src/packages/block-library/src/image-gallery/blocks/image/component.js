import {
	refreshOnParentChange,
	withColibriDataAutoSave,
	withStyledElements,
} from '@kubio/core';
import { defaultAssetURL } from '@kubio/utils';
import { compose } from '@wordpress/compose';
import { useCallback, useEffect } from '@wordpress/element';
import { isEmpty } from 'lodash';
import { hoverEffectValues } from '../../config';
import { ElementsEnum } from './elements';

const Component = ( props ) => {
	const { StyledElements, computed, dataHelper } = props;

	const { showCaption, showOverlay, imageCaption, src, linkEnabled } =
		computed;

	useReplacePlaceholderImage( src, dataHelper );

	const ImageContent = useCallback(
		() => (
			<>
				<StyledElements.Image />
				<StyledElements.Caption shouldRender={ showCaption }>
					{ imageCaption }
				</StyledElements.Caption>

				<StyledElements.ImageOverlay shouldRender={ showOverlay } />
			</>
		),
		[ imageCaption, showCaption, showOverlay ]
	);

	return (
		<StyledElements.ImageContainer>
			<StyledElements.ImageCaptionWrapper>
				{ linkEnabled && (
					<StyledElements.Link href="#">
						<ImageContent />
					</StyledElements.Link>
				) }
				{ ! linkEnabled && <ImageContent /> }
			</StyledElements.ImageCaptionWrapper>
		</StyledElements.ImageContainer>
	);
};

const stylesMapper = ( { computed } = {} ) => {
	const { alt, src } = computed;

	return {
		[ ElementsEnum.IMAGE ]: {
			alt,
			src,
		},
		[ ElementsEnum.IMAGE_OVERLAY ]: {},
		[ ElementsEnum.CAPTION ]: {},
	};
};

const computed = ( dataHelper ) => {
	const parentDataHelper = dataHelper.withParent();
	const caption = parentDataHelper.getProp( 'caption' );
	const hoverEffect = parentDataHelper.getProp( 'hoverEffect' );

	const src = dataHelper.getAttribute( 'url' );

	const alt = dataHelper.getAttribute( 'alt' );
	const imageCaption = dataHelper.getAttribute( 'caption' );

	const showCaption = caption?.enabled && ! isEmpty( imageCaption );

	const showOverlay =
		hoverEffect?.enabled &&
		( hoverEffect?.type === hoverEffectValues.addOverlay ||
			hoverEffect?.type === hoverEffectValues.removeOverlay );

	const linkEnabled =
		[ 'lightbox', 'link', 'media' ].indexOf(
			parentDataHelper.getProp( 'clickBehaviour' )
		) !== -1;

	return {
		dataHelper,
		alt,
		src,
		imageCaption,
		caption,
		showCaption,
		showOverlay,
		linkEnabled,
	};
};

//this is used for predefined sections with gallery. We add placeholder URL from the convert but we need to replace
//the base url of the default assets, because it's different based on every website.
function useReplacePlaceholderImage( src, dataHelper ) {
	useEffect( () => {
		const placeholderBaseUrl = '__kubioDefaultAssetURLPlaceholder__/';
		if ( ! src.includes( placeholderBaseUrl ) ) {
			return;
		}
		const localBaseUrl = defaultAssetURL();
		const newSrc = src.replace( placeholderBaseUrl, localBaseUrl );
		dataHelper.setAttribute( 'url', newSrc );
	}, [] );
}

const ImageGalleryItemCompose = compose(
	refreshOnParentChange(),
	withColibriDataAutoSave( computed ),
	withStyledElements( stylesMapper )
);

const ImageGalleryItem = ImageGalleryItemCompose( Component );

export { ImageGalleryItem };
