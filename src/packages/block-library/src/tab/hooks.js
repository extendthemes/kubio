import { useSelect, select as rootSelect } from '@wordpress/data';
import _ from 'lodash';
import NamesOfBlocks from '../blocks-list';

const getTabsBlockInfo = ( ownProps ) => {
	const { clientId } = ownProps;
	const { getClientIdsOfDescendants, getBlocksByClientId, getBlockOrder } =
		rootSelect( 'core/block-editor' );
	const descendants = getClientIdsOfDescendants( [ clientId ] );
	const descendantsBlocks = getBlocksByClientId( descendants );
	const tabItemsBlock = _.first(
		descendantsBlocks.filter(
			( block ) => block.name === NamesOfBlocks.TAB_ITEMS
		)
	);
	const tabItemsClientId = tabItemsBlock?.clientId;
	const firstTabItemClientId = getBlockOrder( tabItemsClientId )?.[ 0 ];
	const secondTabItemClientId = getBlockOrder( tabItemsClientId )?.[ 1 ];
	return {
		firstTabItemClientId,
		secondTabItemClientId,
		tabItemsClientId,
	};
};

const useTabBlocksInfo = ( ownProps ) => {
	return getTabsBlockInfo( ownProps );
};

export { useTabBlocksInfo, getTabsBlockInfo };
