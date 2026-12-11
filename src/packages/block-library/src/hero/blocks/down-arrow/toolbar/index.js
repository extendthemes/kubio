import {
	LinkRecommendationsControlWithData,
	toolbarFactory,
	ToolbarIconControlWithPath,
	ToolbarPopover,
	ToolbarRegion,
	ToolbarStylePopover,
} from '@kubio/controls';
import { WithDataPathTypes } from '@kubio/core';
import { DataHelperContextFromClientId } from '@kubio/inspectors';
import { __ } from '@wordpress/i18n';
import { justifyCenter, link, tool } from '@wordpress/icons';
import { get } from 'lodash';
import { LinkStyle } from '../../../../button/toolbar';
import { IconStyle } from '../../../../icon/toolbar';
import DownArrowOptions from '../inspector/content/options';

// in the Kubio editor the icon or the button inside the down arrow pass their selection to it, so this toolbar edits
// them too: their settings are stored on the inner block ( same as the inspector )
export const Toolbar = toolbarFactory( ( { dataHelper } ) => {
	const childClientId = get( dataHelper.withChildren(), [ 0, 'clientId' ] );
	const isButton = dataHelper.getProp( 'downarrowType', 'icon' ) === 'button';

	return (
		<>
			{ /* the arrow icon is what the block is: first, like the heading level */ }
			<ToolbarRegion name="type">
				{ !! childClientId && ! isButton && (
					<DataHelperContextFromClientId clientId={ childClientId }>
						<ToolbarIconControlWithPath
							path="name"
							type={ WithDataPathTypes.ATTRIBUTE }
						/>
					</DataHelperContextFromClientId>
				) }
			</ToolbarRegion>
			<ToolbarRegion name="alignLayout">
				<ToolbarPopover
					label={ __( 'Position', 'kubio' ) }
					icon={ justifyCenter }
				>
					<DownArrowOptions
						withPanel={ false }
						showOptions={ false }
						showChildProperties={ false }
					/>
				</ToolbarPopover>
			</ToolbarRegion>
			<ToolbarRegion name="content">
				<ToolbarPopover
					label={ __( 'Down arrow options', 'kubio' ) }
					icon={ tool }
				>
					<DownArrowOptions
						withPanel={ false }
						showOffsets={ false }
						showChildProperties={ false }
					/>
				</ToolbarPopover>
				{ !! childClientId && isButton && (
					<DataHelperContextFromClientId clientId={ childClientId }>
						<ToolbarPopover
							// like the other link popovers
							width={ 340 }
							icon={ link }
							label={ __( 'Button Action', 'kubio' ) }
						>
							<LinkRecommendationsControlWithData />
						</ToolbarPopover>
					</DataHelperContextFromClientId>
				) }
			</ToolbarRegion>
			<ToolbarRegion name="styling">
				{ !! childClientId && (
					<ToolbarStylePopover>
						<DataHelperContextFromClientId
							clientId={ childClientId }
						>
							{ isButton ? <LinkStyle /> : <IconStyle /> }
						</DataHelperContextFromClientId>
					</ToolbarStylePopover>
				) }
			</ToolbarRegion>
		</>
	);
} );
