import { __ } from '@wordpress/i18n';
import metadata from './block.json';
import { extendBlockMeta } from '@kubio/colibri';
import { BlockIcons } from '@kubio/icons';

const settings = extendBlockMeta( metadata, {
	title: __( 'Flip Box', 'kubio' ),
	icon: BlockIcons.FlipBox,
	apiVersion: 2,
	isPro: true,
} );

export { metadata, settings };
