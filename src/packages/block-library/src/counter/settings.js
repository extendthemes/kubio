import metadata from './block.json';
import { __ } from '@wordpress/i18n';
import { BlockIcons } from '@kubio/icons';
import { extendBlockMeta } from '@kubio/colibri';

const settings = extendBlockMeta( metadata, {
	// translators: the Counter block title: a block that shows a number animated counting up ( e.g. 250 happy clients ), not a shop counter or a person who counts
	title: __( 'Counter', 'kubio' ),
	icon: BlockIcons.Counter,
	apiVersion: 3,
	isPro: true,
} );

export { metadata, settings };
