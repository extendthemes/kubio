import { layoutIcon } from '@kubio/icons';
import {
	ToolbarBackgroundControl,
	toolbarFactory,
	ToolbarPopover,
	ToolbarRegion,
} from '@kubio/controls';
import { __ } from '@wordpress/i18n';

import { get } from 'lodash';
import { ContainerWidth } from '../../../../section/toolbar/container-width';
import { LayoutSection } from '../../../inspector/content/layout';
import { elementsByName, NavigationElementsEnum } from '../elements';

const noAncestorOptions = { ancestor: '' };

export const Toolbar = toolbarFactory( ( { dataHelper } ) => {
	const styledElement = get(
		elementsByName,
		NavigationElementsEnum.NAVIGATION_SECTION
	);

	return (
		<>
			<ToolbarRegion name="alignLayout">
				<ToolbarPopover
					label={ __( 'Layout', 'kubio' ) }
					icon={ layoutIcon }
				>
					<LayoutSection
						withPanel={ false }
						withContainerWidth={ false }
					/>
				</ToolbarPopover>
				<ContainerWidth
					dataHelper={ dataHelper }
					propOptions={ noAncestorOptions }
				/>
			</ToolbarRegion>
			<ToolbarRegion name="styling">
				<ToolbarBackgroundControl
					dataHelper={ dataHelper }
					styledElement={ styledElement }
				/>
			</ToolbarRegion>
		</>
	);
} );
