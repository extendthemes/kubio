import { createBlockWithDataHelper } from '@kubio/core';
import NamesOfBlocks from '../../../blocks-list';

const onGallerySelect = ( mediaItems, hooks ) => {
	const { replaceInnerBlocks, getSize, clientId } = hooks;

	if ( mediaItems.length < 0 ) {
		return;
	}

	const size = getSize();

	const imageBlocks = mediaItems.map( ( mediaItem ) => {
		if ( typeof mediaItem === 'undefined' ) {
			return null;
		}
		const { url, sizes, caption, alt, id } = mediaItem;

		let newUrl = url;

		if ( sizes && typeof sizes[ size ] !== 'undefined' ) {
			newUrl = sizes[ size ].url;
		}

		if ( sizes && typeof newUrl === 'undefined' ) {
			newUrl = sizes[ size ].source_url;
		}

		return createBlockWithDataHelper(
			NamesOfBlocks.IMAGE_GALLERY_ITEM,
			( itemDataHelper ) => {
				itemDataHelper.setAttributes( {
					id,
					caption,
					url: newUrl,
					alt,
				} );
			}
		);
	} );

	if ( Array.isArray( imageBlocks ) ) {
		replaceInnerBlocks( clientId, imageBlocks, false );
	}
};

export { onGallerySelect };
