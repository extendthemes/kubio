import {
	getNextSectionNameAndId,
	kubioCloneDeep,
	onOpenTemplateGalleryWithParams,
	transformTemplateToBlock,
} from '@kubio/utils';
import { createBlock } from '@wordpress/blocks';
import { dispatch, select as globalSelect } from '@wordpress/data';
import { __ } from '@wordpress/i18n';
import NamesOfBlocks from '../blocks-list';
import { getRowDefault } from '../row/variations';
import { MENU_ITEMS } from './components/section-options';
import Types from './types.json';
import { SectionElementsEnum } from './elements';
const WidthTypesEnum = Types.WidthTypes;

const WidthTypesClasses = {
	[ WidthTypesEnum.FULL_WIDTH ]: 'h-section-fluid-container',
	[ WidthTypesEnum.BOXED ]: 'h-section-boxed-container',
};

const widthTypesOptions = [
	{ value: WidthTypesEnum.BOXED, label: __( 'Container', 'kubio' ) },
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
const addNewSection = ( { dataHelper, hooks, after = false } = {} ) => {
	const { getBlockIndex, insertBlock, getBlockRootClientId } = hooks;
	const clientId = dataHelper?.clientId;
	const parentClientId = getBlockRootClientId( clientId );
	const currentIndex = getBlockIndex( clientId, parentClientId );
	const newIndex = after ? currentIndex + 1 : currentIndex;
	const block = getSectionBlock();

	// Change Block Title
	const { anchor, name } = getNextSectionNameAndId(
		__( 'Custom section', 'kubio' ),
		hooks
	);
	block.attributes = {
		anchor,
		attrs: { name },
	};

	insertBlock( block, Math.max( newIndex, 0 ), parentClientId );
};
const preventDefault = ( e ) => {
	if ( ! e ) {
		return;
	}
	e.preventDefault();
	e.stopPropagation();
};

const getKubioCategories = ( area ) => {
	let categories =
		globalSelect( 'core/block-editor' ).getSettings()
			?.__experimentalBlockPatternCategories || [];

	categories = categories
		.filter( ( { name } ) => name.startsWith( `${ area }/` ) )
		.map( ( { name } ) =>
			name
				.replace( `${ area }/`, '' )
				.replace( /\./gim, '' )
				.toLowerCase()
		);

	return categories;
};

const ADD_SECTION_BEFORE = {
	label: __( 'Add section before', 'kubio' ),
	action: ( { dataHelper, event, hooks } ) => {
		preventDefault( event );
		addNewSection( { dataHelper, hooks, after: false } );
	},
};
const ADD_SECTION_AFTER = {
	label: __( 'Add section after', 'kubio' ),
	action: ( { dataHelper, event, hooks } ) => {
		preventDefault( event );
		addNewSection( { dataHelper, hooks, after: true } );
	},
};

const replaceSection = async ( dataHelper, content, category ) => {
	const template = kubioCloneDeep( content );
	const blocks = transformTemplateToBlock( template );

	let overlapValue = null;

	if ( category === 'hero-accent' ) {
		overlapValue = dataHelper.getStyle(
			'margin.top.value',
			{},
			{
				styledComponent: SectionElementsEnum.INNER,
			}
		);
	}

	dispatch( 'core/block-editor' ).replaceBlocks(
		dataHelper.clientId,
		blocks
	);

	if ( overlapValue !== null ) {
		const nextDataHelper = dataHelper.withClientId( blocks.clientId );

		nextDataHelper.setStyle( 'margin.top.value', overlapValue, {
			styledComponent: SectionElementsEnum.INNER,
		} );
	}
};

const REPLACE_SECTION = {
	label: __( 'Replace section', 'kubio' ),
	enabled: ( dataHelper ) => {
		if ( ! top.isKubioBlockEditor ) {
			return false;
		}
		const { getEditedPostType } = globalSelect( 'kubio/edit-site' );

		const postType = getEditedPostType();

		const isEditingTemplatePart = postType === 'wp_template_part';
		const { getBlockHierarchyRootClientId, getBlock } =
			globalSelect( 'core/block-editor' );

		const parentClientId = getBlockHierarchyRootClientId(
			dataHelper?.clientId
		);
		const parentBlock = getBlock( parentClientId );

		//if editing template part disable this functionality
		if ( parentBlock?.name === 'kubio/footer' || isEditingTemplatePart ) {
			return false;
		}

		return true;
	},
	action: ( { dataHelper, event, hooks } ) => {
		preventDefault( event );

		let categoryType = 'kubio-content';

		switch ( dataHelper.block.name ) {
			case 'kubio/hero':
			case 'kubio/header':
			case 'kubio/navigation-section':
				categoryType = 'kubio-header';
				break;
			case 'kubio/footer':
				categoryType = 'kubio-footer';
				break;
		}

		let category = dataHelper.getAttribute( 'kubioAI.meta.category' );

		// try to guess the category based on the block anchor
		if ( ! category ) {
			const categories = getKubioCategories( categoryType );
			const anchor = dataHelper
				.getAttribute( 'anchor' )
				.replace( /-\d+$/, '' )
				.replace( /\./gim, '' )
				.toLowerCase();

			if ( categories.includes( anchor ) ) {
				category = anchor;
			}
		}

		onOpenTemplateGalleryWithParams( {
			page: 'sections',
			disabledPages: [ 'starterSite', 'pages' ],
			sections: {
				categoryType,
				category: `${ categoryType }/${ category }`,
				onActionFunc: ( pattern ) =>
					replaceSection( dataHelper, pattern.content, category ),
			},
		} );
	},
};

const sectionMenuItems = [
	[ REPLACE_SECTION ],
	[
		MENU_ITEMS.CHANGE_IMAGE_VIDEO,
		MENU_ITEMS.CHANGE_BACKGROUND,
		MENU_ITEMS.EDIT_LAYOUT,
	],
	[ MENU_ITEMS.ADD_LIST_ITEM, MENU_ITEMS.ITEMS_PER_ROW ],
	[
		MENU_ITEMS.DUPLICATE_BLOCK,
		ADD_SECTION_BEFORE,
		ADD_SECTION_AFTER,
		MENU_ITEMS.SAVE_BLOCK,
	],
	// [ MENU_ITEMS.TOGGLE_ADVANCED_MODE ],
	[ MENU_ITEMS.REMOVE_BLOCK ],
];

const template = getTemplate();
export {
	getNextSectionNameAndId,
	getSectionBlock,
	getTemplate,
	sectionMenuItems,
	template,
	WidthTypesClasses,
	WidthTypesEnum,
	widthTypesOptions,
};
