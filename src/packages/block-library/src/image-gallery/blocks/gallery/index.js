import edit from './edit';
import save from './save';
import { elementsByName } from './elements';
import metadata from './block.json';
import { __ } from '@wordpress/i18n';
import { extendBlockMeta } from '@kubio/colibri';
import { BlockIcons } from '@kubio/icons';

const settings = extendBlockMeta( metadata, {
	title: __( 'Image Gallery', 'kubio' ),
	description: __(
		'Define the number of columns, the image size, and click behavior for your image gallery.',
		'kubio'
	),
	icon: BlockIcons.ImageGallery,
	keywords: [
		__( 'images', 'kubio' ),
		__( 'masonry', 'kubio' ),
		__( 'gallery', 'kubio' ),
		__( 'photo', 'kubio' ),
		__( 'picture', 'kubio' ),
		__( 'photos', 'kubio' ),
	],
	attributes: {},
	apiVersion: 2,
	supports: {
		kubio: {
			elementsByName,
		},
		reusable: false,
		html: false,
	},
	edit,
	save,
	innerBlocksDisableInBetweenInserter: true,
} );

export { metadata, settings };
