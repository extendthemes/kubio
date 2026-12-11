import { getNextSectionNameAndId } from '@kubio/utils';
import { createBlock } from '@wordpress/blocks';
import { __ } from '@wordpress/i18n';
import NamesOfBlocks from '../blocks-list';
import { getRowDefault } from '../row/variations';
import Types from './types.json';
const WidthTypesEnum = Types.WidthTypes;

const WidthTypesClasses = {
	[ WidthTypesEnum.FULL_WIDTH ]: 'h-section-fluid-container',
	[ WidthTypesEnum.BOXED ]: 'h-section-boxed-container',
};

const widthTypesOptions = [
	{ value: WidthTypesEnum.BOXED, label: __( 'Container', 'kubio' ) },
	// translators: section width option: the content spans the full width of the screen, as opposed to boxed
	{ value: WidthTypesEnum.FULL_WIDTH, label: __( 'Full', 'kubio' ) },
];

const getSectionBlock = () => {
	const section = createBlock( NamesOfBlocks.SECTION, {} );
	section.innerBlocks = [];
	return section;
};

//we need to call the function for cases when we insert blocks from template, we will need new style refs so the blocks
//are not linked
const getTemplate = () => {
	return [ getRowDefault() ];
};

const template = getTemplate();
export {
	getNextSectionNameAndId,
	getSectionBlock,
	getTemplate,
	template,
	WidthTypesClasses,
	WidthTypesEnum,
	widthTypesOptions,
};
