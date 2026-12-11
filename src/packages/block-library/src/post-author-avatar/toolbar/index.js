import { __ } from '@wordpress/i18n';
import {
	toolbarFactory,
	ToolbarAlignControlWithPath,
	RangeWithPath,
	ToolbarPopover,
	ToolbarRegion,
} from '@kubio/controls';
import { WithDataPathTypes } from '@kubio/core';
import { ElementsEnum } from '../elements';
import { image } from '@wordpress/icons';

export const Toolbar = toolbarFactory( () => {
	return (
		<>
			<ToolbarRegion name="alignLayout">
				<ToolbarAlignControlWithPath
					path={ 'textAlign' }
					type={ WithDataPathTypes.STYLE }
					style={ ElementsEnum.OUTER }
					alignType={ ToolbarAlignControlWithPath.TYPES.CONTAINER }
					alignDirection={
						ToolbarAlignControlWithPath.DIRECTIONS.HORIZONTAL
					}
				/>
			</ToolbarRegion>
			<ToolbarRegion name="content">
				<ToolbarPopover icon={ image } label={ __( 'Image', 'kubio' ) }>
					<RangeWithPath
						label={ __( 'Avatar size', 'kubio' ) }
						max={ 200 }
						path={ 'avatarSize' }
						type={ WithDataPathTypes.ATTRIBUTE }
					/>
				</ToolbarPopover>
			</ToolbarRegion>
		</>
	);
} );
