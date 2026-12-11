import { PreviewPlaceholder } from '@kubio/controls';
import {
	useFrontEndComponent,
	useIsBlockPreview,
	useJSComponentProps,
	withActiveMedia,
	withColibriDataAutoSave,
	withStyledElements,
} from '@kubio/core';
import { BlockIcons } from '@kubio/icons';
import { BlockIcon, MediaPlaceholder } from '@wordpress/block-editor';
import { compose } from '@wordpress/compose';
import { withDispatch, withSelect } from '@wordpress/data';
import {
	useLayoutEffect,
	useRef,
	useEffect,
	useState,
} from '@wordpress/element';
import { __ } from '@wordpress/i18n';
import classnames from 'classnames';
import NamesOfBlocks from '../../../blocks-list';
import { useKubioInnerBlockProps } from '../../../common/hooks/use-kubio-inner-block-props';
import { ALLOWED_MEDIA_TYPES } from '../../config';
import { ElementsEnum } from './elements';
import { onGallerySelect } from './utils';
import { pick } from 'lodash';

const ALLOWED_BLOCKS = [ NamesOfBlocks.IMAGE_GALLERY_ITEM ];
const ComponentParent = ( props ) => {
	const { galleryHasImages } = props;
	const [ refreshKey, setRefreshKey ] = useState( 0 );

	useEffect( () => {
		setRefreshKey( ( prev ) => {
			return prev + 1;
		} );
	}, [ galleryHasImages ] );

	return <Component key={ refreshKey } { ...props } />;
};

const Component = ( props ) => {
	const { dataHelper, computed, StyledElements, galleryHasImages, clientId } =
		props;
	const { masonry, gridGap, onSelect } = computed;
	const ref = useRef();
	const { getFrontendComponentFunction } = useFrontEndComponent( {
		clientId,
		ref,
		componentName: 'imageGallery',
	} );

	useUploadedPlaceholders( dataHelper );

	const restartMasonry = getFrontendComponentFunction(
		'restartMasonry',
		500
	);
	const stopMasonry = getFrontendComponentFunction( 'stopMasonry', 100 );

	const jsProps = useJSComponentProps( 'image-gallery', {
		showMasonry: masonry,
		gridGap: gridGap?.value,
	} );

	useLayoutEffect( () => {
		if ( masonry ) {
			restartMasonry();
		} else {
			stopMasonry();
		}
	}, [ masonry, restartMasonry, props.attributes, stopMasonry ] );

	const innerBlocksProps = useKubioInnerBlockProps(
		{
			...jsProps,
			ref,
		},
		{
			templateLock: 'all',
			renderAppender: false,
			allowedBlocks: ALLOWED_BLOCKS,
		}
	);

	const isPreview = useIsBlockPreview();

	return (
		<StyledElements.Container>
			{ /* no upload buttons in a block preview */ }
			{ ! galleryHasImages && isPreview && (
				<PreviewPlaceholder icon={ BlockIcons.ImageGallery } />
			) }
			{ ! galleryHasImages && ! isPreview && (
				<MediaPlaceholder
					labels={ {
						title: __( 'Gallery', 'kubio' ),
						instructions: __(
							'Drag images, upload new ones or select files from your library.',
							'kubio'
						),
					} }
					icon={ <BlockIcon icon={ BlockIcons.ImageGallery } /> }
					onSelect={ onSelect }
					accept="image/*"
					allowedTypes={ ALLOWED_MEDIA_TYPES }
					multiple={ true }
				/>
			) }
			{ galleryHasImages && (
				<StyledElements.Gallery { ...innerBlocksProps } />
			) }
		</StyledElements.Container>
	);
};

const mapPropsToElements = ( { computed } ) => {
	const { masonry, columns, caption, hoverEffect } = computed;

	const galleryClassnames = classnames(
		'image-gallery-grid__col-' + columns,
		{
			[ 'hover-effect--' + hoverEffect?.type ]: hoverEffect?.enabled,
			[ 'caption--' + caption?.verticalAlign ]: caption?.enabled,
			[ 'caption-position--' + caption?.position ]: caption?.enabled,
			'wp-block-kubio-image-gallery_masonry': ! masonry,
			'wp-block-kubio-image-gallery_classic': ! masonry,
		}
	);

	return {
		[ ElementsEnum.GALLERY ]: {
			className: galleryClassnames,
		},
	};
};

const computed = ( dataHelper, ownProps ) => {
	const { clientId, replaceInnerBlocks } = ownProps;
	const columns = dataHelper.getPropInMedia(
		'columns',
		dataHelper.getProp( 'columns' ),
		{
			media: ownProps.activeMedia,
		}
	);

	const imagesData = dataHelper.getAttribute( 'imagesData' );
	const masonry = dataHelper.getProp( 'showMasonry' );
	const gridGap = dataHelper.getStyle( 'gridGap' );
	const size = dataHelper.getAttribute( 'size' );
	const caption = dataHelper.getProp( 'caption' );
	const hoverEffect = dataHelper.getProp( 'hoverEffect' );

	const getSize = () => {
		return size;
	};

	const onSelect = ( mediaItems ) => {
		dataHelper.setAttribute(
			'imagesData',
			mediaItems.map( ( item ) =>
				pick( item, [ 'id', 'alt', 'caption', 'url' ] )
			)
		);
		onGallerySelect( mediaItems, {
			replaceInnerBlocks,
			getSize,
			clientId,
		} );
	};

	return {
		masonry,
		columns,
		gridGap,
		caption,
		hoverEffect,
		onSelect,
		imagesData,
	};
};

const ImageGalleryCompose = compose(
	withSelect( ( select, ownProps ) => {
		const { clientId } = ownProps;
		const { getBlockOrder } = select( 'core/block-editor' );
		const galleryHasImages = getBlockOrder( clientId ).length > 0;
		return {
			galleryHasImages,
		};
	} ),
	withDispatch( ( dispatch ) => {
		const { replaceInnerBlocks } = dispatch( 'core/block-editor' );

		return {
			replaceInnerBlocks,
		};
	} ),
	withActiveMedia(),
	withColibriDataAutoSave( computed ),
	withStyledElements( mapPropsToElements )
);

// This is used for setting `imagesData` after save, gallery had placeholders and page refreshed
function useUploadedPlaceholders( dataHelper ) {
	useEffect( () => {
		const imagesData = dataHelper.getAttribute( 'imagesData' );
		if ( imagesData.length > 0 ) {
			return;
		}

		const uploadedImagesData = dataHelper
			.withChildren()
			.map( ( dataHelperItem ) => {
				return dataHelperItem.getAttributes( [
					'id',
					'alt',
					'caption',
					'url',
				] );
			} );
		dataHelper.setAttribute( 'imagesData', uploadedImagesData );
	}, [] );
}

const ImageGallery = ImageGalleryCompose( ComponentParent );
export { ImageGallery, Component };
