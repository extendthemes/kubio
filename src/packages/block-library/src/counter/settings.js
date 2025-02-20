import metadata from './block.json';
import { __ } from '@wordpress/i18n';
import { BlockIcons } from '@kubio/icons';
import { extendBlockMeta } from '@kubio/colibri';

const settings = extendBlockMeta( metadata, {
	title: __( 'Counter', 'kubio' ),
	icon: BlockIcons.Counter,
	apiVersion: 2,
	isPro: true,
} );

export { metadata, settings };
