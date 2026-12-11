import { layoutIcon } from '@kubio/icons';
import { __ } from '@wordpress/i18n';
import {
	toolbarFactory,
	ToolbarRegion,
	ToolbarTypographyControl,
	RangeWithPath,
	ToolbarPopover,
	ToolbarTextAlignControl,
} from '@kubio/controls';
import { useInheritedTextAlign } from '@kubio/global-data';

import { WithDataPathTypes } from '@kubio/core';
import { alignmentControls } from '../../heading/toolbar';

export const TypographyButton = ( { dataHelper } ) => {
	const elementStyle = dataHelper.getProp( 'isLead' ) ? 'lead' : 'p';

	return (
		<ToolbarTypographyControl
			nodeType={ elementStyle }
			dataHelper={ dataHelper }
		/>
	);
};

export const Toolbar = toolbarFactory( ( { dataHelper, hasSelection } ) => {
	const defaultTextAlign = useInheritedTextAlign( dataHelper );
	const { value: textAlign, onChange: onTextAlignChange } =
		dataHelper.useStylePath( 'textAlign', {}, defaultTextAlign );

	return (
		<>
			<ToolbarRegion name="alignLayout">
				{ ! hasSelection && (
					<>
						<ToolbarPopover
							label={ __( 'Layout', 'kubio' ) }
							icon={ layoutIcon }
						>
							<RangeWithPath
								label={ __( 'Excerpt length', 'kubio' ) }
								max={ 100 }
								min={ 10 }
								path={ 'wordCount' }
								type={ WithDataPathTypes.ATTRIBUTE }
							/>
						</ToolbarPopover>
						<ToolbarTextAlignControl
							value={ textAlign }
							onChange={ onTextAlignChange }
							alignmentControls={ alignmentControls }
						/>
					</>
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
