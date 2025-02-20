import metadata from './block.json';
import { extendBlockMeta } from '@kubio/colibri';
import { __ } from '@wordpress/i18n';
import { BlockIcons } from '@kubio/icons';

const settings = extendBlockMeta( metadata, {
	title: __( 'Subscribe Form', 'kubio' ),
	icon: BlockIcons.Subscribe,
	keywords: [ __( 'newsletter', 'kubio' ) ],
	apiVersion: 2,
	isPro: true,
} );

export { metadata, settings };
