import { __ } from '@wordpress/i18n';
import {
	toolbarFactory,
	ToolbarAlignControlWithPath,
	ToolbarPopover,
	ToolbarTypographyControl,
	ToggleControlWithPath,
	TooltipWrapper,
	ColorWithPath,
	ToolbarRegion,
} from '@kubio/controls';
import { WithDataPathTypes, withComputedData } from '@kubio/core';
import { ElementsEnum } from '../elements';
import { link } from '@wordpress/icons';
import { useComputed as useStyleComputed } from '../inspector/style/post-author-name-style';
import { compose } from '@wordpress/compose';

// the same typography as the inspector: on the text element
export const TypographyButton = ( { dataHelper } ) => (
	<ToolbarTypographyControl
		dataHelper={ dataHelper }
		style={ ElementsEnum.TEXT }
	/>
);

export const Toolbar = compose(
	toolbarFactory,
	withComputedData( useStyleComputed )
)( ( { dataHelper, computed } ) => {
	const { addLink, linkDefaultValue } = computed;

	return (
		<>
			<ToolbarRegion name="alignLayout">
				<ToolbarAlignControlWithPath
					path={ 'textAlign' }
					type={ WithDataPathTypes.STYLE }
					style={ ElementsEnum.OUTER }
					alignType={ ToolbarAlignControlWithPath.TYPES.TEXT }
					alignDirection={
						ToolbarAlignControlWithPath.DIRECTIONS.HORIZONTAL
					}
				/>
			</ToolbarRegion>
			<ToolbarRegion name="content">
				<ToolbarPopover icon={ link } label={ __( 'Link', 'kubio' ) }>
					<TooltipWrapper
						leftPosition={ '55px' }
						text={ __(
							'All user’s posts link will be added to Author Name',
							'kubio'
						) }
					>
						<ToggleControlWithPath
							label={ __( 'Add link', 'kubio' ) }
							type={ WithDataPathTypes.ATTRIBUTE }
							path="addLink"
						/>
					</TooltipWrapper>
					{ addLink && (
						<ColorWithPath
							label={ __( 'Link hover color', 'kubio' ) }
							path={ 'typography.color' }
							defaultValue={ linkDefaultValue }
							type={ WithDataPathTypes.STYLE }
							style={ ElementsEnum.LINK }
							state={ 'hover' }
						/>
					) }
				</ToolbarPopover>
			</ToolbarRegion>
			<ToolbarRegion name="text">
				<TypographyButton dataHelper={ dataHelper } />
			</ToolbarRegion>
		</>
	);
} );
