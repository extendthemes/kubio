import {
	toolbarFactory,
	ToolbarAlignControl,
	ToolbarRegion,
	ToolbarStylePopover,
	ToolbarTypographyControl,
} from '@kubio/controls';

import { useInheritedTextAlign } from '@kubio/global-data';
import { PaginationNumbersStyleControls } from '../inspector/style/style';
import { ElementsEnum } from '../elements';

// the same typography as the inspector: on the general element
export const TypographyButton = ( { dataHelper } ) => (
	<ToolbarTypographyControl
		dataHelper={ dataHelper }
		controls={ [ 'font', 'bold', 'italic' ] }
		style={ ElementsEnum.GENERAL }
	/>
);

export const Toolbar = toolbarFactory( ( { dataHelper, hasSelection } ) => {
	const defaultTextAlign = useInheritedTextAlign( dataHelper );
	const { value: textAlign, onChange: onTextAlignChange } =
		dataHelper.useStylePath( 'textAlign', {}, defaultTextAlign );

	return (
		<>
			{ ! hasSelection && (
				<>
					<ToolbarRegion name="alignLayout">
						<ToolbarAlignControl
							value={ textAlign }
							onChange={ onTextAlignChange }
							alignType={ ToolbarAlignControl.TYPES.CONTAINER }
						/>
					</ToolbarRegion>
					<ToolbarRegion name="text">
						<TypographyButton dataHelper={ dataHelper } />
					</ToolbarRegion>
					<ToolbarRegion name="styling">
						<ToolbarStylePopover>
							<PaginationNumbersStyleControls
								showTypographyControl={ false }
							/>
						</ToolbarStylePopover>
					</ToolbarRegion>
				</>
			) }
		</>
	);
} );
