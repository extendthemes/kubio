import {
	convertTemplateFormatToBlock,
	createBlockWithDataHelper,
	getBlockDefaultVariation,
} from '@kubio/core';
import { createBlock } from '@wordpress/blocks';
import _ from 'lodash';
import NamesOfBlocks from '../../../../blocks-list';
import { SectionElementsEnum } from '../../../../section/elements';

const noAncestorOptions = { ancestor: '' };

const TOP_BAR_PROP_PATH = 'meta.isTopBar';

const findTopBarBlock = ( children ) => {
	return _.find( children, ( dataHelper ) => {
		if ( dataHelper.blockName === NamesOfBlocks.NAVIGATION_TOP_BAR ) {
			return true;
		}
	} );
};

const useDefaultTopBarBlock = () => {
	const defaultVariation = getBlockDefaultVariation(
		NamesOfBlocks.NAVIGATION_TOP_BAR
	);

	if ( ! defaultVariation ) {
		return {};
	}

	const { attributes, innerBlocks } = defaultVariation;
	const block = createBlock(
		NamesOfBlocks.NAVIGATION_TOP_BAR,
		attributes,
		convertTemplateFormatToBlock( innerBlocks )
	);
	return block;
};

const getDefaultTopBarBlock = () => {
	const section = createBlockWithDataHelper(
		NamesOfBlocks.NAVIGATION_TOP_BAR,
		( blockDataHelper ) => {
			const outerElement = {
				styledComponent: SectionElementsEnum.OUTER,
				...noAncestorOptions,
			};
			blockDataHelper.setProp(
				TOP_BAR_PROP_PATH,
				true,
				noAncestorOptions
			);
			blockDataHelper.setStyle( 'padding.top.value', 0, outerElement );
			blockDataHelper.setStyle( 'padding.bottom.value', 0, outerElement );
		}
	);

	const row = createBlockWithDataHelper(
		NamesOfBlocks.ROW,
		( blockDataHelper ) => {
			blockDataHelper.setProp(
				'layout',
				{
					itemsPerRow: 2,
					equalWidth: true,
					equalHeight: true,
				},
				noAncestorOptions
			);
		}
	);

	const iconList = createBlockWithDataHelper(
		NamesOfBlocks.ICON,
		( /*blockDataHelper*/ ) => {}
	);

	const leftColumn = createBlockWithDataHelper(
		NamesOfBlocks.COLUMN,
		( /*blockDataHelper*/ ) => {}
	);

	leftColumn.innerBlocks = [ iconList ];

	const socialIcons = createBlockWithDataHelper(
		NamesOfBlocks.ICON,
		( /*blockDataHelper*/ ) => {}
	);

	const rightColumn = createBlockWithDataHelper(
		NamesOfBlocks.COLUMN,
		( /*blockDataHelper*/ ) => {}
	);

	rightColumn.innerBlocks = [ socialIcons ];

	row.innerBlocks = [ leftColumn, rightColumn ];

	section.innerBlocks = [ row ];
	return section;
};

export { findTopBarBlock, getDefaultTopBarBlock, useDefaultTopBarBlock };
