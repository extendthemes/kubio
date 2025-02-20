import { useSelect } from '@wordpress/data';
import _ from 'lodash';
import NamesOfBlocks from '../blocks-list';

const getTabsBlockInfo = ( ownProps, registrySelector ) => {
	const { clientId } = ownProps;
	const { getClientIdsOfDescendants, getBlocksByClientId, getBlockOrder } =
		registrySelector( 'core/block-editor' );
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
	const select = useSelect( ( _select ) => _select );
	return getTabsBlockInfo( ownProps, select );
};

export { useTabBlocksInfo, getTabsBlockInfo };
