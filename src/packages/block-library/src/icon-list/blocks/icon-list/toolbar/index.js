import { layoutIcon } from '@kubio/icons';
import {
	TabPanel,
	ToolbarAlignControl,
	toolbarFactory,
	ToolbarPopover,
	ToolbarRegion,
	ToolbarStylePopover,
} from '@kubio/controls';
import { ToolbarButton } from '@wordpress/components';
import { useCallback } from '@wordpress/element';
import { __ } from '@wordpress/i18n';
import { plusCircle } from '@wordpress/icons';
import {
	IconListLayoutControls,
	useIconListPropertiesComputed,
} from '../../../inspector/content/icon-list-properties';
import { IconStyleControls } from '../../../inspector/style/icon';
import { ItemSpacingControl } from '../../../inspector/style/list';
import { TextStyleControls } from '../../../inspector/style/text';

const styleTabs = [
	{
		name: 'icon',
		title: __( 'Icon', 'kubio' ),
		control: IconStyleControls,
	},
	{
		name: 'text',
		title: __( 'Text', 'kubio' ),
		control: TextStyleControls,
	},
];

const IconListStylePopover = () => {
	return (
		<ToolbarStylePopover>
			<TabPanel className={ 'kubio-streched-tabs' } tabs={ styleTabs }>
				{ ( tab ) => {
					const TabControl = tab.control;
					return <TabControl />;
				} }
			</TabPanel>
		</ToolbarStylePopover>
	);
};

const AddIconListItem = ( { dataHelper } ) => {
	const add = useCallback( () => {
		const children = dataHelper.withChildren();
		const lastChild = children[ children.length - 1 ];

		if ( ! lastChild ) {
			return;
		}

		dataHelper.duplicate( {
			clientId: lastChild.clientId,
			unlink: true,
			selectDuplicate: false,
		} );
	}, [ dataHelper ] );

	return (
		<ToolbarButton
			label={ __( 'Add item', 'kubio' ) }
			icon={ plusCircle }
			onClick={ add }
		/>
	);
};

const ListAlign = ( { dataHelper } ) => {
	const { horizontalAlignProps } =
		useIconListPropertiesComputed( dataHelper );

	return (
		<ToolbarAlignControl
			alignType={ ToolbarAlignControl.TYPES.CONTAINER }
			alignDirection={ ToolbarAlignControl.DIRECTIONS.HORIZONTAL }
			flexValues
			{ ...horizontalAlignProps }
		/>
	);
};

const IconListToolbarControls = ( { dataHelper } ) => {
	return (
		<>
			<ToolbarRegion name="alignLayout">
				<ToolbarPopover
					icon={ layoutIcon }
					label={ __( 'Layout', 'kubio' ) }
				>
					<IconListLayoutControls />
					<ItemSpacingControl />
				</ToolbarPopover>
				<ListAlign dataHelper={ dataHelper } />
			</ToolbarRegion>
			<ToolbarRegion name="items">
				<AddIconListItem dataHelper={ dataHelper } />
			</ToolbarRegion>
			<ToolbarRegion name="styling">
				<IconListStylePopover />
			</ToolbarRegion>
		</>
	);
};

const Toolbar = toolbarFactory( ( { dataHelper } ) => {
	return <IconListToolbarControls dataHelper={ dataHelper } />;
} );

export { Toolbar, IconListToolbarControls, IconListStylePopover };
