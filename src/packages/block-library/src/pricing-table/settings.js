import metadata from './blocks/pricing-table/block.json';
import { extendBlockMeta } from '@kubio/colibri';
import { __ } from '@wordpress/i18n';
import { BlockIcons } from '@kubio/icons';

const settings = extendBlockMeta( metadata, {
	title: __( 'Pricing table', 'kubio' ),
	icon: BlockIcons.PricingTable,
	apiVersion: 2,
	isPro: true,
} );

export { metadata, settings };
