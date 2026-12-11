import {
	ToolbarAlignControlWithPath,
	toolbarFactory,
	ToolbarRegion,
	ToolbarStylePopover,
} from '@kubio/controls';
import { WithDataPathTypes } from '@kubio/core';
import { LinkStyle } from '../../button/toolbar';
import { IconControl } from '../../link/toolbar';
import { ElementsEnum } from '../elements';

// the home button: align, icon and the button Style ( the same popover as the button toolbar ); no action to pick ( it
// links to the home page ) and no add button
export const Toolbar = toolbarFactory( ( { dataHelper } ) => (
	<>
		<ToolbarRegion name="alignLayout">
			<ToolbarAlignControlWithPath
				path={ 'textAlign' }
				type={ WithDataPathTypes.STYLE }
				style={ ElementsEnum.SPACING }
				alignType={ ToolbarAlignControlWithPath.TYPES.CONTAINER }
				alignDirection={
					ToolbarAlignControlWithPath.DIRECTIONS.HORIZONTAL
				}
			/>
		</ToolbarRegion>
		<ToolbarRegion name="content">
			<IconControl dataHelper={ dataHelper } />
		</ToolbarRegion>
		<ToolbarRegion name="styling">
			<ToolbarStylePopover>
				<LinkStyle />
			</ToolbarStylePopover>
		</ToolbarRegion>
	</>
) );
