import { layoutIcon } from '@kubio/icons';
import { __ } from '@wordpress/i18n';
import {
	toolbarFactory,
	ToolbarTypographyControl,
	ToolbarPopover,
	ToolbarRegion,
	ToolbarStylePopover,
	ToolbarTextAlignControl,
} from '@kubio/controls';

import { useInheritedTextAlign } from '@kubio/global-data';

import { alignmentControls } from '../../heading/toolbar';
import { CategoriesContentControls } from '../inspector/content/post-categories-properties';
import { CategoriesStyleControls } from '../inspector/style/post-categories-style';
import { ElementsEnum } from '../elements';

export const TypographyButton = ( { dataHelper } ) => {
	const elementStyle = dataHelper.getProp( 'isLead' ) ? 'lead' : 'p';

	return (
		<ToolbarTypographyControl
			nodeType={ elementStyle }
			dataHelper={ dataHelper }
			controls={ [ 'font', 'bold', 'italic' ] }
			style={ [ ElementsEnum.LINK, ElementsEnum.SEPARATOR ] }
		/>
	);
};

export const Toolbar = toolbarFactory( ( { dataHelper, hasSelection } ) => {
	const defaultTextAlign = useInheritedTextAlign( dataHelper );
	const { value: textAlign, onChange: onTextAlignChange } =
		dataHelper.useStylePath( 'textAlign', {}, defaultTextAlign );

	return (
		<>
			{ ! hasSelection && (
				<>
					<ToolbarRegion name="alignLayout">
						<ToolbarPopover
							icon={ layoutIcon }
							label={ __( 'Layout', 'kubio' ) }
						>
							<CategoriesContentControls
								showAlignControl={ false }
							/>
						</ToolbarPopover>
						<ToolbarTextAlignControl
							value={ textAlign }
							onChange={ onTextAlignChange }
							alignmentControls={ alignmentControls }
						/>
					</ToolbarRegion>
					<ToolbarRegion name="text">
						<TypographyButton dataHelper={ dataHelper } />
					</ToolbarRegion>
					<ToolbarRegion name="styling">
						<ToolbarStylePopover>
							<CategoriesStyleControls
								showTypographyControl={ false }
							/>
						</ToolbarStylePopover>
					</ToolbarRegion>
				</>
			) }
		</>
	);
} );
