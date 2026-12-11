import { doAction } from '@wordpress/hooks';
import _ from 'lodash';

import '@kubio/scripts';
import './common/filters';
import * as postContent from './post-content';
import { useQueryLayout } from './query-layout';
import { registerBlockWithStyle, replaceBlock } from './register';
import storeDataInitializer from './store-data-initializer';
//import frontend scripts
import NamesOfBlocks from './blocks-list';
import { blocksMap } from './blocks-map';
import './frontend';
import { useContactFormApi } from './contact-form/use-contact-form-api';
import { useSwapSectionOf } from './section/toolbar';
// Firefox warnings triggered by react to use this polyfills
import 'raf-polyfill';
import { blockParts } from './block-parts';
import './filters';

storeDataInitializer();

const blocks = _.toArray( blocksMap );

const blocksWithoutContent = blocks.filter(
	( block ) => block?.name !== NamesOfBlocks.CONTENT
);
blocksWithoutContent.forEach( registerBlockWithStyle );
doAction( 'kubio-blocks-registered' );

replaceBlock( postContent );

const getNamesOfBlocks = () => {
	return NamesOfBlocks;
};

const getBlocksMap = () => {
	return blocksMap;
};

const getBlocks = () => {
	return blocks;
};

const getProBlocks = () => {
	return blocks
		.filter( ( block ) => block.settings.isPro )
		.map( ( block ) => block.settings.name );
};

const getBlocksByName = () => {
	return _.keyBy( blocks, 'settings.name' );
};

/**
 * KubioBlockAppender is not needed anymore the in between inserter was modified to accomodate this functionality
 */
const KubioBlockAppender = undefined;

export * from './register';
export {
	KubioBlockAppender,
	blockParts,
	getBlocks,
	getBlocksByName,
	getBlocksMap,
	getNamesOfBlocks,
	getProBlocks,
	useQueryLayout,
	useContactFormApi,
	useSwapSectionOf,
};
