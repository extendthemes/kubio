import {
	BlockIcon,
	store as blockEditorStore,
	useBlockDisplayInformation,
} from '@wordpress/block-editor';
import { useSelect } from '@wordpress/data';
import { InspectorSlot } from '../../inspector-slot-fill';
import { PanelHeader } from '../../panel-header';

// the name and icon of the selected block, like the block card of the default editor
const SelectedBlockHeader = () => {
	const clientId = useSelect(
		( select ) => select( blockEditorStore ).getSelectedBlockClientId(),
		[]
	);
	const blockInformation = useBlockDisplayInformation( clientId );

	if ( ! clientId || ! blockInformation ) {
		return null;
	}

	return (
		<PanelHeader
			title={
				<span className="kubio-panel-header__block">
					<BlockIcon icon={ blockInformation.icon } />
					<span>{ blockInformation.title }</span>
				</span>
			}
		/>
	);
};

export const NavigationBlockSettingsPanel = () => {
	return (
		<div className="kubio-site-navigation-panel kubio-site-navigation-panel--block-settings kubio-sidebar">
			<SelectedBlockHeader />
			<InspectorSlot bubblesVirtually />
		</div>
	);
};
