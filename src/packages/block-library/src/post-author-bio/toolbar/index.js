import {
	toolbarFactory,
	ToolbarAlignControlWithPath,
	ToolbarRegion,
	ToolbarTypographyControl,
} from '@kubio/controls';
import { WithDataPathTypes } from '@kubio/core';
import { ElementsEnum } from '../elements';

// the same typography as the inspector: on the text element
export const TypographyButton = ( { dataHelper } ) => (
	<ToolbarTypographyControl
		dataHelper={ dataHelper }
		style={ ElementsEnum.TEXT }
	/>
);

export const Toolbar = toolbarFactory( ( { dataHelper } ) => {
	return (
		<>
			<ToolbarRegion name="alignLayout">
				<ToolbarAlignControlWithPath
					path={ 'textAlign' }
					type={ WithDataPathTypes.STYLE }
					style={ ElementsEnum.OUTER }
					alignType={ ToolbarAlignControlWithPath.TYPES.TEXT }
					alignDirection={
						ToolbarAlignControlWithPath.DIRECTIONS.HORIZONTAL
					}
				/>
			</ToolbarRegion>
			<ToolbarRegion name="text">
				<TypographyButton dataHelper={ dataHelper } />
			</ToolbarRegion>
		</>
	);
} );
