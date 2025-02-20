import metadata from './block.json';
import { extendBlockMeta } from '@kubio/colibri';
import { __ } from '@wordpress/i18n';
import { BlockIcons } from '@kubio/icons';

const settings = extendBlockMeta( metadata, {
	title: __( 'Breadcrumb', 'kubio' ),
	keywords: [ __( 'breadcrumb', 'kubio' ), __( 'path', 'kubio' ) ],
	icon: BlockIcons.Breadcrumb,
	apiVersion: 2,
	isPro: true,
} );

export { metadata, settings };
