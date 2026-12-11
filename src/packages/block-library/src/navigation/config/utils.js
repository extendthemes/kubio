import { composeBlockWithStyle } from '@kubio/core';
import { createBlocksFromInnerBlocksTemplate } from '@wordpress/blocks';
import _ from 'lodash';
import isEqual from 'react-fast-compare';
import NamesOfBlocks from '../../blocks-list';
import { applyColumnWidth } from '../../column/utils';
import { getNavLayouts } from './layouts';
import { NavLayoutsEnum } from './navigation-types';
import { modificationsByLayoutType } from './types-convert';

const noAncestorOptions = { ancestor: '' };

const hasStickyLayout = ( blocks ) => {
	let hasSticky = false;
	blocks.forEach( ( helper ) => {
		if ( helper.blockName === NamesOfBlocks.NAVIGATION_STICKY_ITEMS ) {
			hasSticky = true;
		}
	} );
	return hasSticky;
};

const blockWithName = ( blocks, name ) => {
	let navigationSection = null;

	if ( blocks && blocks.length ) {
		blocks.forEach( ( helper ) => {
			if ( helper.blockName === name ) {
				navigationSection = helper;
			}
		} );
	}
	return navigationSection;
};

const getNavigationContainer = ( navigationDataHelper ) => {
	return blockWithName(
		navigationDataHelper.withChildren(),
		NamesOfBlocks.NAVIGATION_SECTION
	);
};

const getNormalStateBlock = ( navigationDataHelper ) => {
	const navItem = getNavigationContainer( navigationDataHelper );

	return blockWithName(
		navItem?.withChildren(),
		NamesOfBlocks.NAVIGATION_ITEMS
	);
};

const getStickyStateBlock = ( navigationDataHelper ) => {
	const navContainer = getNavigationContainer( navigationDataHelper );
	return navContainer
		? blockWithName(
				navContainer?.withChildren(),
				NamesOfBlocks.NAVIGATION_STICKY_ITEMS
		  )
		: [];
};

const getNormalStateRows = ( navigationDataHelper ) => {
	const normalStateBlock = getNormalStateBlock( navigationDataHelper );
	return normalStateBlock ? normalStateBlock.withChildren() : [];
};

const getStickyStateRows = ( navigationDataHelper ) => {
	const stickyState = getStickyStateBlock( navigationDataHelper );
	return stickyState && ! Array.isArray( stickyState )
		? stickyState.withChildren()
		: [];
};

const NAVIGATION_COLUMN_TYPE_PROP_PATH = 'internal.navContent.type';
const OTHER_LAYOUT = 'other';

const syncColumn = ( columnHelper, { block, options } ) => {
	const sticky = _.get( options, 'sticky' );

	const width = _.get( options, 'width' );
	const mobileWidth = options.mobileWidth || options.width;
	const widthStyle = applyColumnWidth( {}, width, mobileWidth );
	let internalStyle;
	if ( sticky ) {
		internalStyle = {
			ancestor: {
				sticky: widthStyle,
			},
		};
	} else {
		internalStyle = widthStyle;
	}
	const columnAsTemplate = columnHelper.exportAsTemplate();
	const columnExistingChildren = columnAsTemplate[ 2 ];

	// what the column holds at any depth: a button group in a row of its own inside the column (a column holding the
	// button beside something else, the Universall export's) is the column's button — looked for among its children
	// only, the layout's default one ("BUTTON TEXT") was added beside it on each layout change
	const childrenByName = {};
	const collectNames = ( helper ) =>
		helper.withChildren().forEach( ( child ) => {
			childrenByName[ child.blockName ] = true;
			collectNames( child );
		} );
	collectNames( columnHelper );

	_.each( block[ 2 ], ( child ) => {
		if ( ! _.has( childrenByName, child[ 0 ] ) ) {
			columnExistingChildren.push( child );
		}
	} );

	const newColumn = composeBlockWithStyle(
		NamesOfBlocks.COLUMN,
		{
			attributes: {
				..._.merge( columnAsTemplate[ 1 ], {
					kubio: {
						_style: internalStyle,
						style: options.style || {},
						props: options.props || {},
					},
				} ),
			},
		},
		columnAsTemplate[ 2 ]
	);

	return newColumn;
};

function updateSameStickyLayout( navigationDataHelper ) {
	const rowsHelpers = getNormalStateRows( navigationDataHelper );
	_.each( rowsHelpers, ( rowHelper ) => {
		const rowChildren = rowHelper.withChildren();
		_.each( rowChildren, ( columnHelper ) => {
			const storeOptions = {
				local: true,
				styledComponent: 'container',
			};

			const normalTypeByMedia = columnHelper.getStyleByMedia(
				'columnWidth',
				null,
				{ ancestor: '', fromRoot: true, ...storeOptions }
			);
			_.each( normalTypeByMedia, ( normalType, media ) => {
				if ( ! normalType ) {
					return;
				}
				columnHelper.setStyle( 'columnWidth', normalType, {
					ancestor: 'sticky',
					media,
					unset: true,
					...storeOptions,
				} );
			} );
		} );
	} );
}

const updateLayoutType = ( type, navigationDataHelper, hooks = {} ) => {
	navigationDataHelper.group( () => {
		const { replaceInnerBlocks } = hooks;

		// navigationDataHelper.setContextProp('isChangingLayout', true);

		try {
			const existingRows = getNormalStateRows( navigationDataHelper );
			const itemsBlock = getNormalStateBlock( navigationDataHelper );
			const layout = getNavLayouts().NavLayouts[ type ];
			const stickyType = _.get(
				layout,
				'stickyLayout',
				NavLayoutsEnum.SAME
			);
			const templateRows = layout.rows;

			//update normal layout
			_updateLayoutType( type, navigationDataHelper, {
				existingRows,
				replaceInnerBlocks,
				itemsBlock,
				templateRows,
			} );
			//update sticky layout
			updateStickyLayoutType(
				stickyType,
				navigationDataHelper,
				hooks,
				type
			);
		} catch ( e ) {
			throw e;
		} finally {
			// window.requestIdleCallback(() => {
			// 	setTimeout(() => {
			// 		navigationDataHelper.setContextProp(
			// 			'isChangingLayout',
			// 			false
			// 		);
			// 	}, 100);
			// });
		}
	} );
};

const updateStickyLayoutType = (
	type,
	navigationDataHelper,
	{ replaceInnerBlocks, removeBlock, insertBlock } = {},
	normalLayoutType = ''
) => {
	if ( type === NavLayoutsEnum.SAME ) {
		const stickyBlock = getStickyStateBlock( navigationDataHelper );
		if ( stickyBlock?.clientId ) {
			removeBlock( stickyBlock?.clientId );
		}
		updateSameStickyLayout( navigationDataHelper );
		const modsByBlock = modificationsByLayoutType[ normalLayoutType ];
		syncBlock( navigationDataHelper, modsByBlock, 'sticky' );
		return;
	}

	const templateRows = getNavLayouts().NavLayoutsSticky[ type ]?.rows;

	let itemsBlock = getStickyStateBlock( navigationDataHelper );
	if ( ! itemsBlock ) {
		const normalStateRowsDataHelper =
			getNormalStateRows( navigationDataHelper );

		const newRows = normalStateRowsDataHelper.map( ( dataHelper ) => {
			return dataHelper.exportAsTemplate( true, true );
		} );

		const navigationBlock = createBlocksFromInnerBlocksTemplate( [
			composeBlockWithStyle(
				NamesOfBlocks.NAVIGATION_STICKY_ITEMS,
				{},
				newRows
			),
		] );
		const navigationClientId =
			getNavigationContainer( navigationDataHelper )?.clientId;
		insertBlock( navigationBlock[ 0 ], 0, navigationClientId, false );
	}
	itemsBlock = getStickyStateBlock( navigationDataHelper );
	const existingRows = getStickyStateRows( navigationDataHelper );
	_updateLayoutType( type, navigationDataHelper, {
		existingRows,
		replaceInnerBlocks,
		state: 'sticky',
		itemsBlock,
		templateRows,
	} );
};

const syncBlock = ( dataHelper, modsByBlock, state ) => {
	if ( modsByBlock ) {
		dataHelper.group( () => {
			dataHelper.walk( ( blockDataHelper ) => {
				const mods = modsByBlock?.[ blockDataHelper.blockName ];
				if ( mods ) {
					mods( null, state, blockDataHelper );
				}
			} );
		} );
	}
};

const composeNavigationRows = ( templateRows, existingRows = [] ) => {
	const newLayoutRows = _.cloneDeep( templateRows );
	const colsByType = getColumnsByType( existingRows );

	const newRows = [];
	_.each( newLayoutRows, ( row, index ) => {
		const newRow = [];
		let newRowBlock = [];
		_.each( row, ( templateColumn ) => {
			const existingColumnOfType = colsByType?.[ templateColumn.type ];
			let newCol;
			if ( existingColumnOfType ) {
				const columnHelper = existingColumnOfType.columnHelper;
				newCol = syncColumn( columnHelper, templateColumn );
			} else {
				newCol = templateColumn.block;
			}
			newRow.push( newCol );
		} );
		newRowBlock = [ NamesOfBlocks.ROW, {}, [] ];
		if ( existingRows.length ) {
			let currentRowDataHelper;
			if ( existingRows[ index ] ) {
				currentRowDataHelper = existingRows[ index ];
			} else {
				currentRowDataHelper = existingRows[ 0 ];
				currentRowDataHelper.unlinkBlockAfterDuplicate( false );
			}
			newRowBlock = currentRowDataHelper.exportAsTemplate( false );
		}

		newRowBlock[ 2 ] = newRow;

		newRows.push( newRowBlock );
	} );

	return newRows;
};

const _updateLayoutType = (
	type,
	navigationDataHelper,
	{
		replaceInnerBlocks,
		state = 'normal',
		existingRows,
		itemsBlock,
		templateRows,
	}
) => {
	const modsByBlock = modificationsByLayoutType[ type ];
	const newRows = composeNavigationRows( templateRows, existingRows );

	const dataHelper =
		state === 'normal'
			? getNormalStateBlock( navigationDataHelper )
			: getStickyStateBlock( navigationDataHelper );

	dataHelper.group( () => {
		replaceInnerBlocks(
			itemsBlock?.clientId,
			createBlocksFromInnerBlocksTemplate( newRows )
		);
		return syncBlock( dataHelper, modsByBlock, state );
	} );
};

const getColumnsByType = ( rowsHelpers ) => {
	const cols = [];
	_.each( rowsHelpers, ( rowHelper ) => {
		const rowChildren = rowHelper.withChildren();
		_.each( rowChildren, ( columnHelper ) => {
			const type = columnHelper.getProp(
				NAVIGATION_COLUMN_TYPE_PROP_PATH,
				OTHER_LAYOUT,
				noAncestorOptions
			);
			cols.push( { type, columnHelper } );
		} );
	} );
	return _.mapKeys( cols, 'type' );
};

const detectLayoutType = (
	navigationDataHelper,
	state = 'normal',
	defaultValue = 'custom'
) => {
	const normalStateRows =
		state === 'normal'
			? getNormalStateRows( navigationDataHelper )
			: getStickyStateRows( navigationDataHelper );

	const currentStructure = normalStateRows.map( ( rowHelper ) => {
		const cols = rowHelper.withChildren();
		return cols.map( ( columnHelper ) => {
			return columnHelper.getProp(
				NAVIGATION_COLUMN_TYPE_PROP_PATH,
				OTHER_LAYOUT,
				noAncestorOptions
			);
		} );
	} );

	const navLayouts = getNavLayouts( true );
	const layouts =
		state === 'normal'
			? navLayouts.NavLayouts
			: navLayouts.NavLayoutsSticky;

	let layoutType = defaultValue;
	_.each( layouts, ( { structure }, name ) => {
		if ( isEqual( currentStructure, structure ) ) {
			layoutType = name;
			return false;
		}
	} );

	return layoutType;
};

export {
	hasStickyLayout,
	updateLayoutType,
	updateStickyLayoutType,
	detectLayoutType,
	getStickyStateRows,
	getNormalStateRows,
	getStickyStateBlock,
	NAVIGATION_COLUMN_TYPE_PROP_PATH,
};
