import { layoutIcon } from '@kubio/icons';
import {
	ColorWithPath,
	GradientColorPickerWithPath,
	SeparatorHorizontalLine,
	ToggleGroup,
	toolbarFactory,
	ToolbarPopover,
	ToolbarRegion,
	ToolbarStylePopover,
} from '@kubio/controls';
import { WithDataPathTypes } from '@kubio/core';
import { ToolbarButton } from '@wordpress/components';
import { useCallback, useState } from '@wordpress/element';
import { __ } from '@wordpress/i18n';
import { plusCircle, tabs } from '@wordpress/icons';
import NamesOfBlocks from '../../blocks-list';
import { ElementsEnum } from '../blocks/tab/elements';
import { properties } from '../config';
import { useTabContext } from '../context';
import {
	TabItemsControls,
	TabLayoutControls,
	useTabItemsHooks,
} from '../inspector/content/tab-properties';
import { TabContentAlignControl } from '../inspector/style/content';
import {
	TabHeadAlignControl,
	TabIconControls,
} from '../inspector/style/tab-items';

const { NORMAL } = properties.tabsItemsStates.values;

const commonOptions = {
	type: WithDataPathTypes.STYLE,
	style: ElementsEnum.TAB_ITEM,
};

const TabStyle = ( { dataHelper } ) => {
	const [ state, setState ] = useState( NORMAL );
	const stateMapped = state === NORMAL ? '' : state;
	const showIcons = dataHelper.getProp( 'icons.show' );

	return (
		<>
			<ToggleGroup
				options={ properties.tabsItemsStates.options }
				value={ state }
				onChange={ setState }
			/>
			<GradientColorPickerWithPath
				label={ __( 'Background', 'kubio' ) }
				path={ 'background' }
				state={ stateMapped }
				{ ...commonOptions }
			/>
			<ColorWithPath
				label={ __( 'Text color', 'kubio' ) }
				path={ 'typography.color' }
				state={ stateMapped }
				{ ...commonOptions }
			/>

			<SeparatorHorizontalLine />
			<TabHeadAlignControl label={ __( 'Tab head align', 'kubio' ) } />
			<TabContentAlignControl
				label={ __( 'Tab content align', 'kubio' ) }
			/>

			{ showIcons && (
				<>
					<SeparatorHorizontalLine />
					<TabIconControls
						spacingLabel={ __( 'Icon spacing', 'kubio' ) }
					/>
				</>
			) }
		</>
	);
};

const AddTabItem = ( { dataHelper } ) => {
	const { afterAddHook } = useTabItemsHooks( dataHelper );
	const { setCurrentTabClientId } = useTabContext();

	const onAdd = useCallback( async () => {
		const tabItemsDataHelper = dataHelper
			.withChildren()
			.find( ( child ) => child.blockName === NamesOfBlocks.TAB_ITEMS );
		const items = tabItemsDataHelper?.withChildren() || [];
		const lastItem = items[ items.length - 1 ];

		if ( ! lastItem ) {
			return;
		}

		const newItemDataHelper = await tabItemsDataHelper.duplicate( {
			clientId: lastItem.clientId,
			unlink: true,
			selectDuplicate: false,
		} );

		afterAddHook( newItemDataHelper, items );
		setCurrentTabClientId( newItemDataHelper.clientId );
	}, [ dataHelper, afterAddHook, setCurrentTabClientId ] );

	return (
		<ToolbarButton
			icon={ plusCircle }
			label={ __( 'Add tab', 'kubio' ) }
			onClick={ onAdd }
		/>
	);
};

const Toolbar = toolbarFactory( ( { dataHelper } ) => {
	return (
		<>
			<ToolbarRegion name="alignLayout">
				<ToolbarPopover
					icon={ layoutIcon }
					label={ __( 'Layout', 'kubio' ) }
				>
					<TabLayoutControls />
				</ToolbarPopover>
			</ToolbarRegion>
			<ToolbarRegion name="items">
				<AddTabItem dataHelper={ dataHelper } />
				<ToolbarPopover
					icon={ tabs }
					label={ __( 'Tab items', 'kubio' ) }
				>
					<TabItemsControls clientId={ dataHelper.clientId } />
				</ToolbarPopover>
			</ToolbarRegion>
			<ToolbarRegion name="styling">
				<ToolbarStylePopover>
					<TabStyle dataHelper={ dataHelper } />
				</ToolbarStylePopover>
			</ToolbarRegion>
		</>
	);
} );

export { Toolbar };
