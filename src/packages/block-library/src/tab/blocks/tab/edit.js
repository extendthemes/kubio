import { useDispatch } from '@wordpress/data';
import { useState } from '@wordpress/element';
import { TabContext } from '../../context';
import { useTabBlocksInfo } from '../../hooks';
import { Content } from '../../inspector/content';
import { Style } from '../../inspector/style';
import { Tab } from './component';
import { Toolbar } from '../../toolbar';

function TabEdit( props ) {
	const { firstTabItemClientId } = useTabBlocksInfo( props );

	const [ currentTabClientId, setCurrentTabClientId ] =
		useState( firstTabItemClientId );

	const { selectBlock } = useDispatch( 'core/block-editor' );

	// pass a select tab block function down to tab elements as some of them are in another registry ( provided by BlockContextProvider )
	const selectTabBlock = () => selectBlock( props.clientId );
	const context = {
		setCurrentTabClientId,
		currentTabClientId,
		selectTabBlock,
		tabClientId: props.clientId,
	};

	return (
		<TabContext.Provider value={ context }>
			<Content { ...props } />
			<Style { ...props } />
			<Toolbar />
			<Tab { ...props } />
		</TabContext.Provider>
	);
}

export default TabEdit;
