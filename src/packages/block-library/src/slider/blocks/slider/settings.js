import metadata from './block.json';
import { __ } from '@wordpress/i18n';
import { extendBlockMeta } from '@kubio/colibri';
import { BlockIcons } from '@kubio/icons';
const settings = extendBlockMeta( metadata, {
	title: __( 'Slider', 'kubio' ),
	icon: BlockIcons.Slider,
	keywords: [],
	apiVersion: 3,
	isPro: true,
} );

export { metadata, settings };
