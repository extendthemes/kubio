import {
	toolbarFactory,
	ToolbarRegion,
	ToolbarTypographyControl,
	ToolbarTextAlignControl,
} from '@kubio/controls';

import { useInheritedTextAlign } from '@kubio/global-data';
import HeadingLevelDropdown from '../../heading/toolbar/heading-level-dropdown';
import { alignmentControls } from '../../heading/toolbar';
import { ElementsEnum } from '../elements';

// the same typography as the inspector: the heading level defaults, on the container
export const TypographyButton = ( { dataHelper } ) => {
	const headingType = dataHelper.getAttribute( 'headingType' ) || 'h2';

	return (
		<ToolbarTypographyControl
			nodeType={ headingType }
			dataHelper={ dataHelper }
			style={ ElementsEnum.CONTAINER }
		/>
	);
};

export const Toolbar = toolbarFactory( ( { dataHelper, hasSelection } ) => {
	const defaultTextAlign = useInheritedTextAlign( dataHelper );
	const { value: textAlign, onChange: onTextAlignChange } =
		dataHelper.useStylePath( 'textAlign', {}, defaultTextAlign );
	const headingType = dataHelper.getAttribute( 'headingType', {
		media: 'desktop',
	} );

	return (
		<>
			<ToolbarRegion name="alignLayout">
				{ ! hasSelection && (
					<ToolbarTextAlignControl
						value={ textAlign }
						onChange={ onTextAlignChange }
						alignmentControls={ alignmentControls }
					/>
				) }
			</ToolbarRegion>
			<ToolbarRegion name="type">
				{ ! hasSelection && (
					<HeadingLevelDropdown
						selectedLevel={ headingType }
						onChange={ ( value ) =>
							dataHelper.setAttribute( 'headingType', value )
						}
					/>
				) }
			</ToolbarRegion>
			<ToolbarRegion name="text">
				{ ! hasSelection && (
					<TypographyButton dataHelper={ dataHelper } />
				) }
			</ToolbarRegion>
		</>
	);
} );
