import {
	toolbarFactory,
	ToolbarIconControl,
	ToolbarLinkControl,
	ToolbarRegion,
	ToolbarStylePopover,
} from '@kubio/controls';
import { ToolbarButton } from '@wordpress/components';
import { __ } from '@wordpress/i18n';
import { plusCircle } from '@wordpress/icons';
import { useIconItemComputed } from '../../../inspector/content/icon-item-properties';
import IconStyle from '../inspector/style/icon-style';

export const Toolbar = toolbarFactory( ( { dataHelper } ) => {
	// the same change as the inspector icon picker ( the official style also sets the brand color )
	const { afterIconChange } = useIconItemComputed( dataHelper );
	const onIconChange = ( newIcon ) => {
		dataHelper.setAttribute( 'icon.name', newIcon );
		afterIconChange( newIcon );
	};

	return (
		<>
			{ /* the icon is what the item is: first, like the heading level */ }
			<ToolbarRegion name="type">
				<ToolbarIconControl
					value={ dataHelper.getAttribute( 'icon.name' ) }
					onChange={ onIconChange }
				/>
			</ToolbarRegion>
			<ToolbarRegion name="content">
				<ToolbarLinkControl />
			</ToolbarRegion>
			<ToolbarRegion name="items">
				{ /* an unlinked copy, right after this one */ }
				<ToolbarButton
					icon={ plusCircle }
					label={ __( 'Add icon', 'kubio' ) }
					onClick={ () => dataHelper.duplicate( { unlink: true } ) }
				/>
			</ToolbarRegion>
			<ToolbarRegion name="styling">
				{ /* the sidebar style panel: this icon with the individual style type, else all the icons */ }
				<ToolbarStylePopover>
					<IconStyle
						clientId={ dataHelper.clientId }
						withPanel={ false }
					/>
				</ToolbarStylePopover>
			</ToolbarRegion>
		</>
	);
} );
