import {
	KubioPanelBody,
	SelectControlWithPath,
	SeparatorHorizontalLine,
	SortableCollapseGroupWithData,
	ToggleControlWithPath,
	ToggleGroup,
} from '@kubio/controls';
import {
	useOwnerDocumentContext,
	withComputedData,
	WithDataPathTypes,
} from '@kubio/core';
import { DataHelperContextFromClientId } from '@kubio/inspectors';
import { generateSlug } from '@kubio/utils';
import { useCallback, useMemo } from '@wordpress/element';
import { sprintf, __ } from '@wordpress/i18n';
import { properties } from '../../config';
import { useTabContext } from '../../context';
import { getTabsBlockInfo } from '../../hooks';
import { TabItemProperties } from './tab-item-properties';

const TabLayoutControls_ = ( { computed } ) => {
	const { tabsItemWidth, layout } = computed;
	return (
		<>
			<SelectControlWithPath
				className={ 'kubio-tab-layout-select-control' }
				label={ __( 'Tab layout', 'kubio' ) }
				type={ WithDataPathTypes.PROP }
				options={ properties.layout.options }
				path="layout"
			/>

			<ToggleGroup
				options={ properties.tabsItemsWidth.options[ layout ] }
				label={ __( 'Tab items width', 'kubio' ) }
				{ ...tabsItemWidth }
			/>
		</>
	);
};

const useLayoutComputed = ( dataHelper ) => {
	const layout = dataHelper.getProp( 'layout', 'horizontal' );

	const tabsItemWidth = {
		value: dataHelper.getPropInMedia( `tabItemsWidth.${ layout }` ),
		onChange: ( event ) =>
			dataHelper.setPropInMedia( `tabItemsWidth.${ layout }`, event ),
	};

	return {
		layout,
		tabsItemWidth,
	};
};

const TabLayoutControls =
	withComputedData( useLayoutComputed )( TabLayoutControls_ );

const TabItemsControls_ = ( props ) => {
	const { computed } = props;

	const { afterAddHook, afterDuplicateHook, iconGetter, useIcons } = computed;
	const { tabItemsClientId, activeItems, onItemSelect, afterDeleteHook } =
		useTabData( props );
	return (
		<>
			<ToggleControlWithPath
				label={ __( 'Use icons', 'kubio' ) }
				type={ WithDataPathTypes.PROP }
				path="icons.show"
			/>

			<SeparatorHorizontalLine />
			<DataHelperContextFromClientId clientId={ tabItemsClientId }>
				<SortableCollapseGroupWithData
					activeItems={ activeItems }
					titlePath={ 'title' }
					iconGetter={ iconGetter }
					afterAddHook={ afterAddHook }
					afterDuplicateHook={ afterDuplicateHook }
					afterDeleteHook={ afterDeleteHook }
					onSelect={ onItemSelect }
					allowMultipleExpanded={ false }
					label={ __( 'Tab items', 'kubio' ) }
				>
					{ ( item ) => {
						return (
							<DataHelperContextFromClientId
								clientId={ item.clientId }
							>
								<TabItemProperties useIcons={ useIcons } />
							</DataHelperContextFromClientId>
						);
					} }
				</SortableCollapseGroupWithData>
			</DataHelperContextFromClientId>
		</>
	);
};

const useTabItemsHooks = ( dataHelper ) => {
	const { ownerDocument } = useOwnerDocumentContext();

	const useIcons = dataHelper.getProp( 'icons.show' );

	const iconGetter = ( itemDataHelper ) => {
		if ( ! useIcons ) {
			return false;
		}

		return itemDataHelper.getAttribute( 'icon' );
	};

	const titleGetter = ( item, index ) => {
		return sprintf(
			// translators: %d is the new number of tabs this block has.
			__( 'Tab title %d', 'kubio' ),
			index + 1
		);
	};
	const afterAddHook = ( itemDataHelper, items ) => {
		const title = titleGetter( {}, items.length );
		const newSlug = generateSlug( title, ownerDocument );
		itemDataHelper.setAttribute( 'title', title );
		itemDataHelper.setAttribute( 'slug', newSlug );
	};

	const afterDuplicateHook = ( itemDataHelper, items, item ) => {
		const { title } = item;
		const newSlug = generateSlug( title, ownerDocument );
		itemDataHelper.setAttribute( 'slug', newSlug );
	};

	return {
		useIcons,
		afterAddHook,
		afterDuplicateHook,
		iconGetter,
		titleGetter,
	};
};

const useTabData = ( ownProps ) => {
	const {
		setCurrentTabClientId,
		currentTabClientId: activeItem,
		selectTabBlock,
	} = useTabContext();

	const onItemSelect = useCallback(
		( item ) => {
			setCurrentTabClientId( item.id );
		},
		[ setCurrentTabClientId ]
	);

	const { tabItemsClientId, firstTabItemClientId, secondTabItemClientId } =
		getTabsBlockInfo( ownProps );

	const afterDeleteHook = useCallback(
		( item ) => {
			if ( item.id === activeItem ) {
				setCurrentTabClientId(
					activeItem === firstTabItemClientId
						? secondTabItemClientId
						: firstTabItemClientId
				);
			}
			selectTabBlock();
		},
		[ setCurrentTabClientId, activeItem ]
	);

	const activeItems = useMemo( () => {
		return activeItem ? [ activeItem ] : [];
	}, [ activeItem ] );

	return {
		tabItemsClientId,
		activeItems,
		onItemSelect,
		afterDeleteHook,
	};
};

const TabItemsControls =
	withComputedData( useTabItemsHooks )( TabItemsControls_ );

const Component = ( props ) => {
	return (
		<KubioPanelBody title={ __( 'Tab Properties', 'kubio' ) }>
			<TabLayoutControls />
			<TabItemsControls clientId={ props.clientId } />
		</KubioPanelBody>
	);
};

export default Component;
export { TabLayoutControls, TabItemsControls, useTabItemsHooks };
