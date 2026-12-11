import { starFilled } from '@wordpress/icons';
import {
	toolbarFactory,
	ToolbarLinkControl,
	ToolbarPopover,
	ToolbarRegion,
} from '@kubio/controls';

import { DataHelperContextFromClientId } from '@kubio/inspectors';
import { __ } from '@wordpress/i18n';
import { IconListItemIconControls } from '../../../inspector/content/icon-list-item-properties';
import { IconListStylePopover } from '../../icon-list/toolbar';

const Toolbar = toolbarFactory( ( { dataHelper } ) => {
	const iconListClientId = dataHelper.withParent()?.clientId;

	return (
		<>
			<ToolbarRegion name="content">
				<ToolbarPopover
					icon={ starFilled }
					label={ __( 'Icon', 'kubio' ) }
				>
					<IconListItemIconControls />
				</ToolbarPopover>
				<ToolbarLinkControl />
			</ToolbarRegion>
			<ToolbarRegion name="styling">
				{ iconListClientId && (
					// the items are styled from the icon list
					<DataHelperContextFromClientId
						clientId={ iconListClientId }
					>
						<IconListStylePopover />
					</DataHelperContextFromClientId>
				) }
			</ToolbarRegion>
		</>
	);
} );

export { Toolbar };
