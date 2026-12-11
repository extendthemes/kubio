import { __experimentalUseSlotFills as useSlotFills } from '@wordpress/components';
import AdvancedControls from './advanced-controls-panel';
import { default as InspectorControls } from '../inspector-controls';
import groups from '../inspector-controls/groups';
// kubio start: position controls go in the Settings tab on WP < 7.1
import PositionControls from './position-controls-panel';
import { wpVersionCompare } from '@kubio/utils';
// kubio end

const SettingsTab = ( { showAdvancedControls = false } ) => {
	const defaultFills = useSlotFills( groups.default.name );
	const bindingsFills = useSlotFills( groups.bindings.name );
	// kubio: position controls go in the Settings tab on WP < 7.1
	const isWp71 = wpVersionCompare( '7.1', '>=' );
	// Expand the advanced panel when there are no other fills
	// in the settings tab.
	const hasOtherFills = !! defaultFills?.length || !! bindingsFills?.length;

	return (
		<>
			<InspectorControls.Slot />
			{ /* kubio: position controls go in the Settings tab on WP < 7.1 ( 0062204, the Styles tab has them on 7.1+ ) */ }
			{ ! isWp71 && <PositionControls /> }
			<InspectorControls.Slot group="bindings" />
			{ showAdvancedControls && (
				<div>
					<AdvancedControls initialOpen={ ! hasOtherFills } />
				</div>
			) }
		</>
	);
};

export default SettingsTab;
