import { extendBlockMeta } from '@kubio/colibri';
import { BlockIcons } from '@kubio/icons';
import { __ } from '@wordpress/i18n';
import metadata from './block.json';
import { variationsFilter } from './variations-filter';

const settings = extendBlockMeta( metadata, {
	title: __( 'Image Collage', 'kubio' ),
	icon: BlockIcons.ImageCollage,
	apiVersion: 2,
	isPro: true,
	variationsFilter,
} );

export { settings, metadata };
