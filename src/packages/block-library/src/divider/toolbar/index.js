import { starEmpty, starFilled } from '@wordpress/icons';
import {
	SeparatorHorizontalLine,
	ToolbarAlignControl,
	toolbarFactory,
	ToolbarPopover,
	ToolbarRegion,
	ToolbarStylePopover,
} from '@kubio/controls';
import { useInheritedTextAlign } from '@kubio/global-data';
import { __ } from '@wordpress/i18n';

import { dividerTypes } from '../config';

import { DividerIconControls } from '../inspector/content/divider-properties';
import IconStyle from '../inspector/style/icon';
import LineStyle from '../inspector/style/line';

export const Toolbar = toolbarFactory( ( { dataHelper } ) => {
	const { DIRECTIONS, TYPES } = ToolbarAlignControl;

	const defaultTextAlign = useInheritedTextAlign( dataHelper );
	const { value: textAlign, onChange: onTextAlignChange } =
		dataHelper.useStylePath( 'textAlign', {}, defaultTextAlign );

	const withIcon = dataHelper.getProp( 'type' ) === dividerTypes.ICON;

	return (
		<>
			<ToolbarRegion name="alignLayout">
				<ToolbarAlignControl
					value={ textAlign }
					onChange={ onTextAlignChange }
					alignType={ TYPES.CONTAINER }
					alignDirection={ DIRECTIONS.HORIZONTAL }
				/>
			</ToolbarRegion>
			<ToolbarRegion name="content">
				<ToolbarPopover
					label={ __( 'Icon', 'kubio' ) }
					icon={ withIcon ? starFilled : starEmpty }
				>
					<DividerIconControls inToolbar />
					{ withIcon && (
						<>
							<SeparatorHorizontalLine />
							<IconStyle withPanel={ false } />
						</>
					) }
				</ToolbarPopover>
			</ToolbarRegion>
			<ToolbarRegion name="styling">
				<ToolbarStylePopover>
					<LineStyle withPanel={ false } />
				</ToolbarStylePopover>
			</ToolbarRegion>
		</>
	);
} );
