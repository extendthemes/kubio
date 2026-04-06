import { useGetGlobalSessionProp } from '@kubio/editor-data';
import { useCurrentInspectorTab } from '@kubio/inspectors';
import { UpgradeToPro } from '@kubio/pro';
import {
	showSupplementaryUpgradeToPRO,
	getCanShowProNotice,
} from '@kubio/utils';
import { createSlotFill } from '@wordpress/components';
import { useSelect } from '@wordpress/data';
import { Fragment } from '@wordpress/element';
import { map } from 'lodash';
import { STORE_KEY } from '../../store/constants';
import BlockArea from './areas/block-area';
import DocumentArea from './areas/document-area';
const { Slot: InspectorSlot, Fill: InspectorFill } = createSlotFill(
	'ColibriEditSiteBlockEditorSidebarInspector'
);

export const UpgradeToProWithArgs = () => {
	const { currentSidebar, selectedBlock } = useSelect(
		( select ) => ( {
			currentSidebar:
				select( STORE_KEY )
					.getEditorOpenedSidebar()
					?.split?.( '/sidebar/' )
					.at( 1 ) || null,
			selectedBlock: select( 'core/block-editor' ).getSelectedBlock(),
		} ),
		[]
	);

	const [ currentTab ] = useCurrentInspectorTab();

	let canShow =
		showSupplementaryUpgradeToPRO() || currentSidebar === 'document';

	canShow = getCanShowProNotice( canShow, currentTab );


	if ( ! canShow ) {
		return <></>;
	}

	return (
		<UpgradeToPro
			urlArgs={ {
				source: selectedBlock ? selectedBlock.name : currentSidebar,
				content: selectedBlock ? currentTab : '',
			} }
		/>
	);
};

const SidebarComplementaryAreaFills = () => {
	const { subsidebars } = useSelect( ( select ) => ( {
		subsidebars: select( STORE_KEY ).getSubSidebars(),
	} ) );

	const isReady = useGetGlobalSessionProp( 'ready', false );

	return isReady ? (
		<>
			<DocumentArea />
			<BlockArea>
				<InspectorSlot bubblesVirtually />
			</BlockArea>
			{ map( subsidebars, ( item, key ) => (
				<Fragment key={ key }>{ item }</Fragment>
			) ) }
		</>
	) : null;
};

export const SidebarInspectorFill = InspectorFill;
export { SidebarComplementaryAreaFills };
