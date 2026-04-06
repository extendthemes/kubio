import { BaseControl, Button, PanelBody } from '@wordpress/components';
import { compose } from '@wordpress/compose';
import { __ } from '@wordpress/i18n';
import { useDispatch, withSelect } from '@wordpress/data';
import { MediaUpload, MediaUploadCheck } from '@wordpress/block-editor';

import {
	SelectControlWithPath,
	GutentagSelectControl,
	ToggleControlWithPath,
	VerticalAlignControlWithPath,
	HorizontalTextAlignControlWithPath,
	SeparatorHorizontalLine,
	RangeWithPath,
	KubioPanelBody,
} from '@kubio/controls';

import { withComputedData, WithDataPathTypes } from '@kubio/core';
import { ElementsEnum } from '../../blocks/gallery/elements';
import { getBackendData } from '@kubio/utils';

import {
	imageSizeOptions,
	imagePlaceholderSizeOptions,
	clickTypeOptions,
	ALLOWED_MEDIA_TYPES,
	captionPositionOptions,
	captionPositionValues,
	imageSizeValues,
} from '../../config';

import { onGallerySelect } from '../../blocks/gallery/utils';
import { pick } from 'lodash';

const Panel = ( { computed } ) => {
	const {
		onSelect,
		caption,
		imagesIds,
		imageUrls,
		sizeProps,
		hasPlaceholders,
	} = computed;

	return (
		<KubioPanelBody title={ __( 'Gallery Properties', 'kubio' ) }>
			<BaseControl>
				<MediaUploadCheck>
					<MediaUpload
						onSelect={ onSelect }
						allowedTypes={ ALLOWED_MEDIA_TYPES }
						accept="image/*"
						multiple={ true }
						gallery={ true }
						value={ imagesIds }
						urls={ imageUrls }
						render={ ( { open } ) => (
							<>
								<Button
									isPrimary
									onClick={ open }
									className={ 'kubio-button-100' }
								>
									{ __( 'Manage images', 'kubio' ) }
								</Button>
							</>
						) }
					/>
				</MediaUploadCheck>
			</BaseControl>

			<SeparatorHorizontalLine />

			<RangeWithPath
				label={ __( 'Number of columns', 'kubio' ) }
				min={ 1 }
				max={ 12 }
				capMax
				type={ WithDataPathTypes.PROP }
				path="columns"
				media={ 'current' }
			/>

			<SeparatorHorizontalLine />

			<ToggleControlWithPath
				label={ __( 'Use masonry', 'kubio' ) }
				type={ WithDataPathTypes.PROP }
				path="showMasonry"
				isProOnly={ true }
				upgradeUrlArgs={ { source: 'gallery', content: 'masonry' } }
			/>

			<GutentagSelectControl
				label={ __( 'Image size', 'kubio' ) }
				{ ...sizeProps }
				options={
					hasPlaceholders
						? imagePlaceholderSizeOptions
						: imageSizeOptions
				}
			/>

			<SelectControlWithPath
				label={ __( 'Click behaviour', 'kubio' ) }
				type={ WithDataPathTypes.PROP }
				options={ clickTypeOptions }
				path="clickBehaviour"
			/>

			<SeparatorHorizontalLine />

			<ToggleControlWithPath
				label={ __( 'Show caption', 'kubio' ) }
				type={ WithDataPathTypes.PROP }
				path="caption.enabled"
			/>

			{ caption?.enabled && (
				<>
					<SelectControlWithPath
						label={ __( 'Caption position', 'kubio' ) }
						type={ WithDataPathTypes.PROP }
						options={ captionPositionOptions }
						path="caption.position"
					/>

					{ ( caption?.position === captionPositionValues.over ||
						caption?.position ===
							captionPositionValues.over_on_hover ) && (
						<VerticalAlignControlWithPath
							label={ __( 'Vertical align', 'kubio' ) }
							path="caption.verticalAlign"
							type={ WithDataPathTypes.PROP }
						/>
					) }

					<HorizontalTextAlignControlWithPath
						label={ __( 'Text align', 'kubio' ) }
						path="textAlign"
						useContentAlignIcons={ false }
						type={ WithDataPathTypes.STYLE }
						style={ ElementsEnum.CAPTION }
					/>
				</>
			) }
		</KubioPanelBody>
	);
};

const useComputed = ( dataHelper, ownProps ) => {
	const { getImages } = ownProps;
	const { clientId } = dataHelper;
	const caption = dataHelper.getProp( 'caption' );
	const { replaceInnerBlocks } = useDispatch( 'core/block-editor' );
	const baseUrl = getBackendData( 'base_url' );
	const childrenDataHelpers = dataHelper.withChildren();
	const hasPlaceholders = childrenDataHelpers.every( ( dataHelperItem ) => {
		const url = dataHelperItem.getAttribute( 'url' );
		return ! url.includes( baseUrl );
	} );

	const getImagesData = () => {
		const ids = dataHelper.withChildren().map( ( dataHelperItem ) => {
			return dataHelperItem.getAttribute( 'id' );
		} );

		const queryArgs = [
			'postType',
			'attachment',
			{
				include: ids.join( ',' ),
				_fields: 'id,source_url,media_details',
			},
		];

		const images = getImages( queryArgs );

		const currentImagesData = dataHelper.getAttribute( 'imagesData' );

		if ( images === null ) {
			return currentImagesData;
		}

		const newImages = [];

		// `getEntityRecords` has a bug, it brings cached results for caption or metadata.
		// because of this bug, we'll keep the old captions and we'll merge only the necessary data like `media_sizes`.
		// captions should be updated only in `onSelect` anyway.
		currentImagesData.forEach( ( i, index ) => {
			const id = i.id;
			const newItem = images.find( ( j ) => id === j.id );
			newImages[ index ] = { ...i, ...newItem };
		} );

		return newImages.map( ( img ) => {
			return {
				id: img.id,
				url: img?.source_url ? img?.source_url : img?.url,
				sizes: img?.media_details?.sizes,
				caption: img?.caption,
			};
		} );
	};

	const getSize = () => {
		return dataHelper.getAttribute( 'size' );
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

	const sizeProps = {
		value: hasPlaceholders
			? imageSizeValues.full
			: dataHelper.getAttribute( 'size' ),
		onChange: ( newSize ) => {
			dataHelper.setAttribute( 'size', newSize );
			const images = getImagesData();
			if ( images ) {
				onSelect( images );
			}
		},
	};

	const imagesIds = childrenDataHelpers.map( ( dataHelperItem ) =>
		dataHelperItem.getAttribute( 'id' )
	);
	const imageUrls = childrenDataHelpers.map( ( dataHelperItem ) =>
		dataHelperItem.getAttribute( 'url' )
	);
	return {
		caption,
		onSelect,
		imagesIds,
		sizeProps,
		hasPlaceholders,
		imageUrls,
	};
};

const composed = compose(
	withSelect( ( select ) => {
		const {
			getMedia,
			getEntityRecords,
			isResolving,
			hasFinishedResolution,
		} = select( 'core' );

		const getImages = ( args ) => {
			// Sometimes this one gets bugged https://github.com/WordPress/gutenberg/issues/27771
			const images = getEntityRecords( ...args );
			return images;
		};

		return {
			getMedia,
			getEntityRecords,
			isResolving,
			hasFinishedResolution,
			getImages,
		};
	} ),
	withComputedData( useComputed )
);

const GalleryProperties = composed( Panel );
export { GalleryProperties };
