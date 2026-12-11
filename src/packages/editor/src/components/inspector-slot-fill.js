import { createSlotFill } from '@wordpress/components';

const { Slot: InspectorSlot, Fill: InspectorFill } = createSlotFill(
	'ColibriEditSiteBlockEditorSidebarInspector'
);

export const SidebarInspectorFill = InspectorFill;
export { InspectorSlot };
