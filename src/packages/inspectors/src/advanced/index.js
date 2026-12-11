import ColibriAdvancedInspector from './inspector';
import { AdvancedInspectorControls } from './inspector-controls';
import { useIsBlockPreview } from '@kubio/core';

const AdvancedStyleBlockInspector = () => {
	const isPreviewMode = useIsBlockPreview();
	if ( isPreviewMode ) {
		return <></>;
	}

	return (
		<>
			<ColibriAdvancedInspector />
		</>
	);
};

export { AdvancedStyleBlockInspector, AdvancedInspectorControls };
