import {
	toolbarFactory,
	ToolbarStylePopover,
	ToolbarAlignControlWithPath,
	ToolbarRegion,
} from '@kubio/controls';
import { IconControl } from '../../link/toolbar';
import { WithDataPathTypes } from '@kubio/core';
import { ElementsEnum } from '../elements';
import { LinkStyle } from '../../button/toolbar';

export const Toolbar = toolbarFactory( ( { dataHelper } ) => {
	return (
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
	);
} );
