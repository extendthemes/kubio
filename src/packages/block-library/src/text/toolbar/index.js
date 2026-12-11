import {
	toolbarFactory,
	ToolbarRegion,
	ToolbarTextAlignControl,
} from '@kubio/controls';

import {} from '@kubio/format-library';
import { useInheritedTextAlign } from '@kubio/global-data';

import { __ } from '@wordpress/i18n';
import {
	alignCenter,
	alignJustify,
	alignLeft,
	alignRight,
} from '@wordpress/icons';

const alignmentControls = [
	{
		icon: alignLeft,
		title: __( 'Align text left', 'kubio' ),
		align: 'left',
	},
	{
		icon: alignCenter,
		title: __( 'Align text center', 'kubio' ),
		align: 'center',
	},
	{
		icon: alignRight,
		title: __( 'Align text right', 'kubio' ),
		align: 'right',
	},
	{
		icon: alignJustify,
		title: __( 'Justify text', 'kubio' ),
		align: 'justify',
	},
];

export const Toolbar = toolbarFactory( ( { dataHelper, hasSelection } ) => {
	const defaultTextAlign = useInheritedTextAlign( dataHelper );
	const { value: textAlign, onChange: onTextAlignChange } =
		dataHelper.useStylePath( 'textAlign', {}, defaultTextAlign );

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
		</>
	);
} );
