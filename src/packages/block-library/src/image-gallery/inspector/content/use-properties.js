import { getBackendData } from '@kubio/utils';
import { useDispatch, useSelect } from '@wordpress/data';
import { useMemo } from '@wordpress/element';
import { onGallerySelect } from '../../blocks/gallery/utils';
import { pick } from 'lodash';
import { imageSizeValues } from '../../config';

export const useProperties = ( dataHelper ) => {
	const { replaceInnerBlocks } = useDispatch( 'core/block-editor' );

	const { getEntityRecords } = useSelect(
		( select ) => select( 'core' ),
		[]
	);

	return useMemo( () => {
		const { clientId } = dataHelper;
		const caption = dataHelper.getProp( 'caption' );
		const baseUrl = getBackendData( 'base_url' );
		const childrenDataHelpers = dataHelper.withChildren();
		const hasPlaceholders = childrenDataHelpers.every(
			( dataHelperItem ) => {
				const url = dataHelperItem.getAttribute( 'url' );
				return ! url.includes( baseUrl );
			}
		);

		const getImagesData = () => {
			const ids = dataHelper.withChildren().map( ( dataHelperItem ) => {
				return dataHelperItem.getAttribute( 'id' );
			} );

			const images = getEntityRecords( 'postType', 'attachment', {
				include: ids.join( ',' ),
				_fields: 'id,source_url,media_details',
			} );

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
	}, [ dataHelper, getEntityRecords, replaceInnerBlocks ] );
};
