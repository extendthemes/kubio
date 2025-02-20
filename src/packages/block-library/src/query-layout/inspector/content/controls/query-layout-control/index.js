import { SelectWithIconControl } from '@kubio/controls';
import {
	convertTemplateFormatToBlock,
	useGroupDispatch,
	withComputedData,
} from '@kubio/core';
import { properties } from './config';

import { createBlock } from '@wordpress/blocks';
import { useDispatch, useSelect } from '@wordpress/data';
import { useEffect, useState } from '@wordpress/element';
import { __ } from '@wordpress/i18n';
import _ from 'lodash';
import { COLUMN_TYPE_VALUES, columnTypePath } from '../../../../config';
import { sidebarColumnFactory } from '../../../../data/default-content/sidebar-column';
import { kubioCloneDeep } from '@kubio/utils';

const QueryLayoutControl_ = ( { computed } ) => {
	const { layout, rowDataHelper } = computed;

	useBackwardCompatability( rowDataHelper );

	return (
		<>
			<SelectWithIconControl
				label={ __( 'Layout', 'kubio' ) }
				{ ...layout }
			/>
		</>
	);
};
const useQueryLayout = ( dataHelper ) => {
	const LAYOUT_VALUES = properties.queryLayout.values;
	const defaultDataHelperOptions = {};
	const { moveBlocksUp, replaceInnerBlocks } =
		useDispatch( 'core/block-editor' );
	const currentTheme = useSelect(
		( select ) => select( 'core' ).getCurrentTheme()?.stylesheet
	);
	const { getBlocks } = useSelect( 'core/block-editor' );
	const rows = dataHelper.withChildren( defaultDataHelperOptions );
	const rowDataHelper = _.get( rows, 0, null );
	const columns = rowDataHelper?.withChildren();

	useBackwardCompatability( rowDataHelper );

	function getNodeByType( columnType ) {
		let node = null;
		const findNodeByType = ( dataHelper_ ) => {
			if ( dataHelper_.getProp( columnTypePath ) === columnType ) {
				node = dataHelper_;
			}
		};

		const columnsDataHelper = rowDataHelper?.withChildren() || [];
		columnsDataHelper.forEach( findNodeByType );

		return node;
	}

	const queryColumnHelper = getNodeByType( COLUMN_TYPE_VALUES.QUERY );

	const sidebarColumnHelper = getNodeByType( COLUMN_TYPE_VALUES.SIDEBAR );

	function getQueryColumnHelperIsFirst() {
		const firstColumn = _.get( columns, 0 );

		return (
			firstColumn?.getProp( columnTypePath ) === COLUMN_TYPE_VALUES.QUERY
		);
	}

	const getLayoutType = () => {
		if ( queryColumnHelper && ! sidebarColumnHelper ) {
			return LAYOUT_VALUES.NO_SIDEBAR;
		}

		const queryColumnHelperIsFirst = getQueryColumnHelperIsFirst();
		if ( queryColumnHelperIsFirst ) {
			return LAYOUT_VALUES.SIDEBAR_RIGHT;
		}
		return LAYOUT_VALUES.SIDEBAR_LEFT;
	};

	const [ layoutType, setLayoutType ] = useState( getLayoutType() );

	function reorderColumns( newLayoutType, oldLayoutType ) {
		const rowClientId = rowDataHelper.clientId;
		if (
			newLayoutType === LAYOUT_VALUES.SIDEBAR_LEFT &&
			oldLayoutType === LAYOUT_VALUES.SIDEBAR_RIGHT
		) {
			moveBlocksUp( [ sidebarColumnHelper.clientId ], rowClientId, true );
		}
		if (
			newLayoutType === LAYOUT_VALUES.SIDEBAR_RIGHT &&
			oldLayoutType === LAYOUT_VALUES.SIDEBAR_LEFT
		) {
			moveBlocksUp( [ queryColumnHelper.clientId ], rowClientId, true );
		}
	}

	async function insertSidebar( newLayout ) {
		const rowClientId = rowDataHelper.clientId;
		const sidebarColumnTemplate = sidebarColumnFactory( currentTheme );
		const [ name, attributes, innerBlocks ] = sidebarColumnTemplate;
		const sidebarColumnBlock = createBlock(
			name,
			attributes,
			convertTemplateFormatToBlock( innerBlocks )
		);
		const columnBlocks = kubioCloneDeep( getBlocks( rowClientId ) );
		const index = newLayout === LAYOUT_VALUES.SIDEBAR_LEFT ? 0 : 1;
		columnBlocks.splice( index, 0, sidebarColumnBlock );
		await replaceInnerBlocks( rowClientId, columnBlocks );
		updateQueryColumnWidth();
	}

	async function removeSidebar() {
		const rowClientId = rowDataHelper.clientId;
		const columnBlocks = getBlocks( rowClientId );
		const newColumnBlocks = columnBlocks.filter(
			( block ) => block?.clientId !== sidebarColumnHelper.clientId
		);
		await replaceInnerBlocks( rowClientId, newColumnBlocks );
		updateQueryColumnWidth();
	}

	function updateQueryColumnWidth() {
		const columnSizes = properties.queryColumnSizes;
		rowDataHelper.setProp( 'layout.equalWidth', false );
		_.each( columnSizes, ( columnWidth, media ) => {
			queryColumnHelper.setStyle( 'columnWidth', columnWidth, {
				styledComponent: 'container',
				local: true,
				media,
			} );
		} );
	}

	async function handleChangeLayoutType( newLayout ) {
		switch ( layoutType ) {
			case LAYOUT_VALUES.SIDEBAR_LEFT:
			case LAYOUT_VALUES.SIDEBAR_RIGHT:
				if ( newLayout === LAYOUT_VALUES.NO_SIDEBAR ) {
					removeSidebar( newLayout );
				} else {
					reorderColumns( newLayout, layoutType );
				}
				break;
			case LAYOUT_VALUES.NO_SIDEBAR:
				await insertSidebar( newLayout );
				break;
		}
	}

	const applyGroupDispatch = useGroupDispatch();
	const layout = {
		value: layoutType,
		options: properties.queryLayout.options,
		onChange: ( newLayout ) => {
			applyGroupDispatch( () => {
				setLayoutType( newLayout );
				return handleChangeLayoutType( newLayout );
			} );
		},
	};
	return layout;
};
const useComputed = ( dataHelper ) => {
	const rowDataHelper = _.get( dataHelper.withChildren(), '0' );
	const layout = useQueryLayout( dataHelper );
	return {
		rowDataHelper,
		layout,
	};
};

function useBackwardCompatability( rowDataHelper ) {
	useEffect( () => {
		const lock = rowDataHelper.getAttribute( 'templateLock' );
		if ( lock === 'all' ) {
			rowDataHelper.silent( () =>
				rowDataHelper.setAttribute( 'templateLock', 'insert' )
			);
		}
	}, [] );
}

const QueryLayoutControl =
	withComputedData( useComputed )( QueryLayoutControl_ );

export { QueryLayoutControl, useQueryLayout };
