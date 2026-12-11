import { isBlobURL } from '@wordpress/blob';
import { useInstanceId } from '@wordpress/compose';
import { useCallback, useMemo, useRef, useState } from '@wordpress/element';
import { get, noop, omit, pick } from 'lodash';
import { LinkApi } from '../edit/config';
import {
	DEFAULT_SIZE_SLUG,
	LINK_DESTINATION_ATTACHMENT,
	LINK_DESTINATION_MEDIA,
} from '../edit/constants';

export const pickRelevantMediaFiles = ( image ) => {
	const imageProps = pick( image, [ 'alt', 'id', 'caption' ] );

	const urlByDefaultSize =
		get( image, [ 'sizes', DEFAULT_SIZE_SLUG, 'url' ] ) ||
		get( image, [
			'media_details',
			'sizes',
			DEFAULT_SIZE_SLUG,
			'source_url',
		] );

	imageProps.url = urlByDefaultSize || image.url;
	return imageProps;
};

/**
 * Is the URL a temporary blob URL? A blob URL is one that is used temporarily
 * while the image is being uploaded and will not have an id yet allocated.
 *
 * @param {number=} id  The id of the image.
 * @param {string=} url The url of the image.
 * @return {boolean} Is the URL a Blob URL
 */
export const isTemporaryImage = ( id, url ) => ! id && isBlobURL( url );

/**
 * Returns the handler that sets the image attributes from a selected media.
 *
 * @param {Object} dataHelper
 * @return {Function} onSelectImage( media )
 */
export const useOnSelectImage = ( dataHelper ) => {
	const { id, url, alt, caption, link } = dataHelper.getAttributes( [
		'id',
		'url',
		'alt',
		'caption',
		'link',
	] );

	const { linkDestination } = new LinkApi( { colibriLink: link } )
		.linkForGutenberg;

	return useCallback(
		( media ) => {
			if ( ! media || ! media.url ) {
				dataHelper.setAttributes( {
					url: '',
					alt: '',
					id: '',
					title: '',
					caption: '',
				} );
				return;
			}

			let mediaAttributes = pickRelevantMediaFiles( media );

			// the alt and the caption come from the new image together, empty ones too ( a caption of the old image kept
			// under a new one described it wrong; user 2026-12-02 ); only while the image is still uploading, the alt and
			// caption written meanwhile are kept
			if ( isTemporaryImage( id, url ) ) {
				mediaAttributes = omit( mediaAttributes, [
					...( alt ? [ 'alt' ] : [] ),
					...( caption ? [ 'caption' ] : [] ),
				] );
			} else if ( media.id && media.id === id ) {
				// the same image picked again keeps the texts written for it
				mediaAttributes = omit( mediaAttributes, [ 'alt', 'caption' ] );
			} else {
				mediaAttributes = {
					alt: '',
					caption: '',
					...mediaAttributes,
				};
			}

			let additionalAttributes;
			// Reset the dimension attributes if changing to a different image.
			if ( ! media.id || media.id !== id ) {
				additionalAttributes = {
					sizeSlug: DEFAULT_SIZE_SLUG,
				};
			} else {
				// Keep the same url when selecting the same file, so "Image Size"
				// option is not changed.
				additionalAttributes = { url };
			}

			// Check if the image is linked to it's media.
			if ( linkDestination === LINK_DESTINATION_MEDIA ) {
				// Update the media link.
				mediaAttributes.href = media.url;
			}

			// Check if the image is linked to the attachment page.
			if ( linkDestination === LINK_DESTINATION_ATTACHMENT ) {
				// Update the media link.
				mediaAttributes.href = media.link;
			}

			dataHelper.setAttributes( {
				...mediaAttributes,
				...additionalAttributes,
			} );
		},
		[ id, url, alt, caption, linkDestination, dataHelper ]
	);
};

/**
 * Crop state shared by the block toolbar and the image component ( both are
 * rendered by the block edit ).
 *
 * The component registers in `beforeCroppingRef` what has to run before the
 * image editor replaces the image ( measuring the rendered image ). The image
 * editor fills its controls ( zoom, aspect ratio, rotate, apply / cancel ) in
 * the `cropControlsSlot` the toolbar renders right after the crop button.
 *
 * @return {Object} image editing state
 */
export const useImageEditing = () => {
	const [ isEditingImage, setIsEditingImage ] = useState( false );
	const [ naturalSize, setNaturalSize ] = useState( {} );
	const beforeCroppingRef = useRef( noop );
	const cropControlsSlot = `kubio-image-crop-controls-${ useInstanceId(
		useImageEditing
	) }`;

	const onStartCropping = useCallback( () => {
		beforeCroppingRef.current();
		setIsEditingImage( true );
	}, [] );

	return useMemo(
		() => ( {
			isEditingImage,
			setIsEditingImage,
			naturalSize,
			setNaturalSize,
			beforeCroppingRef,
			onStartCropping,
			cropControlsSlot,
		} ),
		[ isEditingImage, naturalSize, onStartCropping, cropControlsSlot ]
	);
};
