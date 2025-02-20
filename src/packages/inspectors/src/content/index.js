import { BlockInspector, useBlockEditContext } from '@wordpress/block-editor';
import { ContentInspectorControls } from './content-inspector';

import {
	ProModalTextContext,
	useProModal,
	isFreeVersion,
	ProBadge,
	UpgradeToProOverlay
} from '@kubio/pro';

import { blockIsFromPro } from "@kubio/utils"
import { store as blockEditorStore } from '@wordpress/block-editor';
import { useSelect } from '@wordpress/data';

const ContentBlockInspector = () => {
	const {
		selectedBlockName,
	} = useSelect((select) => {
		const {
			getSelectedBlockClientId,
			getBlockName,
		} = select(blockEditorStore);
	
		const selectedBlockClientId = getSelectedBlockClientId();
		return {
			selectedBlockName: selectedBlockClientId
				? getBlockName(selectedBlockClientId)
				: null
		};
	}, []);

	const flag = blockIsFromPro(selectedBlockName);

	return (
		<div style={{ position: 'relative' }}>
			<UpgradeToProOverlay flag={flag} urlArgs={{
				source: "sidebar-content/" + selectedBlockName,
				content: selectedBlockName,
			}} />
			<BlockInspector />
		</div>
	);
};

export { ContentBlockInspector, ContentInspectorControls };
