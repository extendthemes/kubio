import { layoutIcon } from '@kubio/icons';
import {
	ToolbarBackgroundControl,
	toolbarFactory,
	ToolbarPopover,
	ToolbarRegion,
} from '@kubio/controls';
import { __ } from '@wordpress/i18n';
import { ProMoreOptions } from '@kubio/pro';

import { get } from 'lodash';
import { ContainerWidth } from '../../../../section/toolbar/container-width';
import { elementsByName, SectionElementsEnum } from '../elements';
import { SpacingSection } from '../inspector/content/spacing';

export const Toolbar = toolbarFactory( ( { dataHelper } ) => {
	const styledElement = get( elementsByName, SectionElementsEnum.OUTER );

	return (
		<>
			<ToolbarRegion name="alignLayout">
				<ToolbarPopover
					label={ __( 'Layout', 'kubio' ) }
					icon={ layoutIcon }
				>
					<SpacingSection withPanel={ false } />
				</ToolbarPopover>
				<ContainerWidth dataHelper={ dataHelper } />
			</ToolbarRegion>
			<ToolbarRegion name="styling">
				<ToolbarBackgroundControl
					dataHelper={ dataHelper }
					styledElement={ styledElement }
					footer={
						<ProMoreOptions
							label={ __(
								'More background options available in PRO',
								'kubio'
							) }
							urlArgs={ {
								source: 'background',
								content: 'top-bar-toolbar',
							} }
						/>
					}
				/>
			</ToolbarRegion>
		</>
	);
} );
