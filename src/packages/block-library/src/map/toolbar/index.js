import { toolbarFactory, ToolbarPopover, ToolbarRegion } from '@kubio/controls';
import { __ } from '@wordpress/i18n';
import { mapMarker } from '@wordpress/icons';
import { MapOptionsControls } from '../inspector/content/map-options';

const Toolbar = toolbarFactory( () => {
	return (
		<ToolbarRegion name="content">
			<ToolbarPopover
				icon={ mapMarker }
				label={ __( 'Map settings', 'kubio' ) }
			>
				<MapOptionsControls />
			</ToolbarPopover>
		</ToolbarRegion>
	);
} );

export { Toolbar };
