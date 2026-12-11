import { layoutIcon, dividersIcon } from '@kubio/icons';
import {
	ToolbarBackgroundControl,
	triggerAnchoredToolbarFactory,
	ToolbarPopover,
	ToolbarRegion,
} from '@kubio/controls';
import { __ } from '@wordpress/i18n';
import { get } from 'lodash';
import { ContainerWidth } from '../../section/toolbar/container-width';
import { elementsByName, SectionElementsEnum } from '../elements';
import { LayoutSection } from '../inspector/content/layout';

import { DividersSection } from '../../section/inspector/style/dividers';

export const Toolbar = triggerAnchoredToolbarFactory( ( { dataHelper } ) => {
	const styledElement = get( elementsByName, SectionElementsEnum.OUTER );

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
						withSpacing
					/>
				</ToolbarPopover>
				<ContainerWidth dataHelper={ dataHelper } />
			</ToolbarRegion>
			<ToolbarRegion name="styling">
				<ToolbarBackgroundControl
					dataHelper={ dataHelper }
					styledElement={ styledElement }
				/>
				<ToolbarPopover
					label={ __( 'Dividers', 'kubio' ) }
					icon={ dividersIcon }
				>
					<DividersSection withPanel={ false } />
				</ToolbarPopover>
			</ToolbarRegion>
		</>
	);
} );
