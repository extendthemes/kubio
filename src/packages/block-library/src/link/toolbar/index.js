import {
	IconPickerWithPath,
	SeparatorHorizontalLine,
	ToggleControlWithPath,
	ToolbarAlignControlWithPath,
	toolbarFactory,
	ToolbarLinkControl,
	ToolbarPopover,
	ToolbarRegion,
	ToolbarStylePopover,
} from '@kubio/controls';
import { WithDataPathTypes } from '@kubio/core';
import { DataHelperContextFromClientId } from '@kubio/inspectors';
import { ElementsEnum } from '../../link-group/elements';
import { ToolbarButton } from '@wordpress/components';
import {
	plusCircle,
	starFilled,
	starEmpty,
	typography,
} from '@wordpress/icons';
import { useDispatch } from '@wordpress/data';
import { TEXT_IDENTIFIER } from '../component';
import { __ } from '@wordpress/i18n';
import IconStylePanel from '../../link/inspector/style/icon-style';
import LinkStylePanel from '../../link/inspector/style/link-style';

import { useInheritedTextAlign } from '@kubio/global-data';

export const GroupAlign = ( {
	dataHelper,
	useCurrentClientId = false,
	path = 'textAlign',
	alignType = ToolbarAlignControlWithPath.TYPES.CONTAINER,
} ) => {
	const { DIRECTIONS } = ToolbarAlignControlWithPath;

	const groupColibriData = dataHelper.withParent();
	const groupClientId = useCurrentClientId
		? dataHelper.clientId
		: groupColibriData?.clientId;

	const defaultTextAlign = useInheritedTextAlign();

	return (
		<DataHelperContextFromClientId clientId={ groupClientId }>
			<ToolbarAlignControlWithPath
				path={ path }
				type={ WithDataPathTypes.STYLE }
				style={ ElementsEnum.SPACING }
				alignType={ alignType }
				alignDirection={ DIRECTIONS.HORIZONTAL }
				defaultValue={ defaultTextAlign }
			/>
		</DataHelperContextFromClientId>
	);
};

export const IconControl = ( { dataHelper } ) => {
	const showIcon = dataHelper.getProp( 'showIcon' );
	return (
		<ToolbarPopover
			icon={ showIcon ? starFilled : starEmpty }
			label={ 'Icon Settings' }
		>
			<ToggleControlWithPath
				label={ __( 'Display icon', 'kubio' ) }
				type={ WithDataPathTypes.PROP }
				path="showIcon"
			/>
			{ showIcon && (
				<>
					<IconPickerWithPath
						path="icon.name"
						type={ WithDataPathTypes.ATTRIBUTE }
					/>
					<SeparatorHorizontalLine />
					<IconStylePanel withPanel={ false } />
				</>
			) }
		</ToolbarPopover>
	);
};

// an icon-only button or link ( no text ) has nothing to click to type in: this puts the caret in its empty text,
// where the placeholder then shows. Hidden once there is text
export const AddText = ( { dataHelper } ) => {
	const { selectionChange } = useDispatch( 'core/block-editor' );
	const hasText = !! dataHelper.getAttribute( 'text' );
	const showsIcon = !! dataHelper.getProp( 'showIcon' );
	if ( hasText || ! showsIcon ) {
		return null;
	}
	return (
		<ToolbarButton
			icon={ typography }
			label={ __( 'Add text', 'kubio' ) }
			onClick={ () =>
				selectionChange( dataHelper.clientId, TEXT_IDENTIFIER, 0, 0 )
			}
		/>
	);
};

export const AddLink = ( {
	dataHelper,
	label = __( 'Add link', 'kubio' ),
} ) => {
	return (
		<ToolbarButton
			icon={ plusCircle }
			label={ label }
			onClick={ () => {
				dataHelper.duplicate( { unlink: true } );
			} }
		/>
	);
};

export const Toolbar = toolbarFactory( ( { dataHelper } ) => {
	return (
		<>
			<ToolbarRegion name="alignLayout">
				<GroupAlign dataHelper={ dataHelper } />
			</ToolbarRegion>
			<ToolbarRegion name="content">
				<ToolbarLinkControl />
				<IconControl dataHelper={ dataHelper } />
				<AddText dataHelper={ dataHelper } />
			</ToolbarRegion>
			<ToolbarRegion name="items">
				<AddLink dataHelper={ dataHelper } />
			</ToolbarRegion>
			<ToolbarRegion name="styling">
				<ToolbarStylePopover>
					<LinkStylePanel withPanel={ false } />
				</ToolbarStylePopover>
			</ToolbarRegion>
		</>
	);
} );
