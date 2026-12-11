import {
	RangeWithUnitWithPath,
	toolbarFactory,
	ToolbarPopover,
	ToolbarRegion,
} from '@kubio/controls';
import { WithDataPathTypes } from '@kubio/core';
import { __ } from '@wordpress/i18n';
import { fullHeight } from '@wordpress/icons';
import { ElementsEnum } from '../elements';

const commonOptions = {
	type: WithDataPathTypes.STYLE,
	style: ElementsEnum.CONTAINER,
};

export const Toolbar = toolbarFactory( () => {
	return (
		<ToolbarRegion name="alignLayout">
			<ToolbarPopover
				icon={ fullHeight }
				label={ __( 'Spacer Height', 'kubio' ) }
			>
				<RangeWithUnitWithPath
					label={ __( 'Height', 'kubio' ) }
					path={ 'height' }
					max={ 300 }
					min={ 1 }
					capMin
					{ ...commonOptions }
				/>
			</ToolbarPopover>
		</ToolbarRegion>
	);
} );
