import {
	ToggleGroup,
	ToolbarAlignControlWithPath,
	toolbarFactory,
	ToolbarPopover,
	ToolbarRegion,
	ToolbarStylePopover,
} from '@kubio/controls';
import { WithDataPathTypes } from '@kubio/core';
import { layoutIcon } from '@kubio/icons';
import { useDispatch } from '@wordpress/data';
import { __ } from '@wordpress/i18n';
import { LinkStyle } from '../../button/toolbar';
import { IconControl } from '../../link/toolbar';
import { actionOptions, getActionAttributes } from '../actions';
import { ElementsEnum } from '../elements';

// previous / next: what the button is, first, in a Layout popover ( user, 2026-11-16: "put it into a layout popover" );
// it also sets the text, like the inspector's Button Action
const ActionControl = ( { dataHelper } ) => {
	const { updateBlockAttributes } = useDispatch( 'core/block-editor' );

	return (
		<ToolbarPopover
			icon={ layoutIcon }
			label={ __( 'Layout', 'kubio' ) }
			size="small"
		>
			<ToggleGroup
				label={ __( 'Button Action', 'kubio' ) }
				options={ actionOptions }
				value={ dataHelper.getAttribute( 'action' ) }
				onChange={ ( nextAction ) =>
					updateBlockAttributes(
						dataHelper.clientId,
						getActionAttributes(
							nextAction,
							dataHelper.getAttribute( 'text' )
						)
					)
				}
			/>
		</ToolbarPopover>
	);
};

// the posts pagination previous / next button: like a button, without an action to pick ( the link is the page ) and
// without adding buttons
export const Toolbar = toolbarFactory( ( { dataHelper } ) => (
	<>
		<ToolbarRegion name="type">
			<ActionControl dataHelper={ dataHelper } />
		</ToolbarRegion>
		<ToolbarRegion name="alignLayout">
			<ToolbarAlignControlWithPath
				path={ 'textAlign' }
				type={ WithDataPathTypes.STYLE }
				style={ ElementsEnum.SPACING }
				alignType={ ToolbarAlignControlWithPath.TYPES.CONTAINER }
				alignDirection={
					ToolbarAlignControlWithPath.DIRECTIONS.HORIZONTAL
				}
			/>
		</ToolbarRegion>
		<ToolbarRegion name="content">
			<IconControl dataHelper={ dataHelper } />
		</ToolbarRegion>
		<ToolbarRegion name="styling">
			<ToolbarStylePopover>
				<LinkStyle />
			</ToolbarStylePopover>
		</ToolbarRegion>
	</>
) );
