import _ from 'lodash';
import { __ } from '@wordpress/i18n';
import metadata from './block.json';
import { extendBlockMeta } from '@kubio/colibri';
import { BlockIcons } from '@kubio/icons';
import sliderMetaData from '../slider/blocks/slider/block.json';

const mergedMeta = _.merge( {}, sliderMetaData, metadata );
const settings = extendBlockMeta( mergedMeta, {
	title: __( 'Carousel', 'kubio' ),
	icon: BlockIcons.Carousel,
	isPro: true,
	keywords: [],
	apiVersion: 2,
} );
export { metadata, settings };
