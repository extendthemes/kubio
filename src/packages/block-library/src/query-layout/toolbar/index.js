import { layoutIcon } from '@kubio/icons';
import { __ } from '@wordpress/i18n';
import { ProMoreOptions } from '@kubio/pro';
import { stretchWide } from '@wordpress/icons';
import {
	toolbarFactory,
	ToolbarRegion,
	SelectControlWithPath,
	ToolbarBackgroundControl,
	ToolbarPopover,
} from '@kubio/controls';
import { compose } from '@wordpress/compose';
import { SectionElementsEnum } from '../elements';
import { widthTypesOptions } from '../../section/config';
import { WithDataPathTypes, withComputedData } from '@kubio/core';
import {
	QueryLayoutContentControls,
	useComputed,
} from '../inspector/content/layout';

export const Toolbar = compose(
	toolbarFactory,
	withComputedData( useComputed )
)( ( { dataHelper, hasSelection, computed } ) => {
	return (
		<>
			<ToolbarRegion name="alignLayout">
				{ ! hasSelection && (
					<>
						<ToolbarPopover
							icon={ layoutIcon }
							label={ __( 'Layout', 'kubio' ) }
						>
							<QueryLayoutContentControls
								computed={ computed }
								showWidthControl={ false }
							/>
						</ToolbarPopover>
						<ToolbarPopover
							icon={ stretchWide }
							label={ __( 'Container width', 'kubio' ) }
						>
							<SelectControlWithPath
								options={ widthTypesOptions }
								label={ __( 'Container width', 'kubio' ) }
								type={ WithDataPathTypes.PROP }
								path="width"
							/>
						</ToolbarPopover>
					</>
				) }
			</ToolbarRegion>
			<ToolbarRegion name="styling">
				{ ! hasSelection && (
					<ToolbarBackgroundControl
						dataHelper={ dataHelper }
						styledElement={ SectionElementsEnum.OUTER }
						footer={
							<ProMoreOptions
								label={ __(
									'More background options available in PRO',
									'kubio'
								) }
								urlArgs={ {
									source: 'background',
									content: 'query-layout-toolbar',
								} }
							/>
						}
					/>
				) }
			</ToolbarRegion>
		</>
	);
} );
