import { PanelBody } from '@wordpress/components';

// inspector panels that are also rendered in a block toolbar popover, without the panel
const PanelWrapper = ( {
	withPanel = true,
	as: Panel = PanelBody,
	children,
	...panelProps
} ) => {
	if ( ! withPanel ) {
		return <>{ children }</>;
	}

	return <Panel { ...panelProps }>{ children }</Panel>;
};

export { PanelWrapper };
