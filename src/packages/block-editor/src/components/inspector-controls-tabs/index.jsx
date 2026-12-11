// kubio start: the tabs are a TabPanel with the icon above the label ( Kubio's sidebar CSS targets the TabPanel markup )
import { Flex, Icon, TabPanel } from '@wordpress/components';
import { useEffect, useMemo, useRef, useState } from '@wordpress/element';
// kubio end
import { useSelect, useDispatch } from '@wordpress/data';
import { TAB_SETTINGS, TAB_STYLES, TAB_LIST_VIEW, TAB_CONTENT } from './utils';
import SettingsTab from './settings-tab';
import StylesTab from './styles-tab';
import ContentTab from './content-tab';
import { ListViewContentPopover } from '../inspector-controls/list-view-content-popover';
import InspectorControls from '../inspector-controls';
import { unlock } from '../../lock-unlock';
import { store as blockEditorStore } from '../../store';

// kubio: removed the private `Tabs` and the `@wordpress/ui` Tooltip ( Kubio renders a TabPanel, see below )

export default function InspectorControlsTabs( {
	blockName,
	clientId,
	hasBlockStyles,
	tabs,
	isSectionBlock,
	contentClientIds,
} ) {
	const listViewRef = useRef( null );
	// kubio: removed the `showIconLabels` preference ( the Kubio tabs always show the icon and the label )

	// Get any requested inspector tab (used for initial state when programmatically switching)
	const { requestedTab } = useSelect( ( select ) => ( {
		requestedTab: unlock(
			select( blockEditorStore )
		).getRequestedInspectorTab(),
	} ) );

	// kubio start: the TabPanel is uncontrolled, so a programmatic tab switch remounts it on the wanted tab
	const [ programmaticTab, setProgrammaticTab ] = useState( () => ( {
		clientId,
		tabName: requestedTab?.tabName,
		revision: 0,
	} ) );
	const selectTabProgrammatically = ( tabName ) => {
		setProgrammaticTab( ( current ) => ( {
			clientId,
			tabName,
			revision: current.revision + 1,
		} ) );
	};
	// A request made for another block does not apply to this one.
	const initialTabName =
		programmaticTab.clientId === clientId
			? programmaticTab.tabName
			: undefined;
	// The tab the TabPanel shows, kept up to date by `handleTabSelect`.
	const selectedTabIdRef = useRef( initialTabName );
	// kubio end
	const isProgrammaticSwitchRef = useRef( false );
	const {
		__unstableSetOpenListViewPanel: setOpenListViewPanel,
		__unstableIncrementListViewExpandRevision:
			incrementListViewExpandRevision,
		__unstableSetAllListViewPanelsOpen: setAllListViewPanelsOpen,
	} = useDispatch( blockEditorStore );
	const { clearRequestedInspectorTab } = unlock(
		useDispatch( blockEditorStore )
	);

	// Handle explicit inspector tab requests (panel opening, refs, clear).
	// Tab state is initialized from requestedTab above.
	useEffect( () => {
		if ( ! requestedTab ) {
			return;
		}

		// Mark as handled (programmatic switch)
		isProgrammaticSwitchRef.current = true;

		// Switch to the requested tab
		// kubio start: the TabPanel is uncontrolled ( remount it on the requested tab )
		if ( selectedTabIdRef.current !== requestedTab.tabName ) {
			selectTabProgrammatically( requestedTab.tabName );
		}
		// kubio end

		// Handle tab-specific options
		if (
			requestedTab.tabName === TAB_LIST_VIEW.name &&
			requestedTab.options?.openPanel
		) {
			// Open the specific panel for List View
			setOpenListViewPanel( requestedTab.options.openPanel );
			incrementListViewExpandRevision();
		}

		// Clear the request
		clearRequestedInspectorTab();
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [
		requestedTab,
		setOpenListViewPanel,
		incrementListViewExpandRevision,
		clearRequestedInspectorTab,
	] );

	// kubio: removed the "auto-select the first tab" effect ( the TabPanel falls back to the first tab itself )

	// kubio: the TabPanel calls this on mount too, which opens the List View panels like upstream's initialize effect
	const handleTabSelect = ( tabId ) => {
		// kubio: remember the shown tab ( the TabPanel is uncontrolled )
		selectedTabIdRef.current = tabId;

		// If manually switching to List View tab (not via click-through), open all panels
		if (
			tabId === TAB_LIST_VIEW.name &&
			! isProgrammaticSwitchRef.current
		) {
			setAllListViewPanelsOpen();
			incrementListViewExpandRevision();
		}

		// Reset the flag
		isProgrammaticSwitchRef.current = false;
	};

	const hasListViewTab = tabs.some(
		( tab ) => tab.name === TAB_LIST_VIEW.name
	);

	const switchToListView = ( targetClientId ) => {
		if ( hasListViewTab ) {
			// Open only the target panel
			setOpenListViewPanel( targetClientId );
			incrementListViewExpandRevision();
			// Mark this as a programmatic switch
			isProgrammaticSwitchRef.current = true;
			// kubio: the TabPanel is uncontrolled ( remount it on the List View tab )
			selectTabProgrammatically( TAB_LIST_VIEW.name );
		}
	};

	// kubio start: the tab title is the icon above the label
	const memoizedTabs = useMemo( () => {
		return tabs.map( ( { icon, title, ...rest } ) => ( {
			...rest,
			title: (
				<Flex
					direction={ 'column' }
					justify="center"
					align="center"
					gap={ 0 }
				>
					<Icon icon={ icon } />
					<span>{ title }</span>
				</Flex>
			),
		} ) );
	}, [ tabs ] );
	// kubio end

	// kubio start: a TabPanel instead of the private `Tabs` ( the Kubio tabs look )
	return (
		<TabPanel
			className="block-editor-block-inspector__tabs kubio-core-blocks-tabs"
			tabs={ memoizedTabs }
			initialTabName={ initialTabName }
			onSelect={ handleTabSelect }
			key={ `${ clientId }-${ programmaticTab.revision }` }
		>
			{ ( tab ) => {
				if ( tab.name === TAB_CONTENT.name ) {
					return (
						<>
							<ContentTab
								contentClientIds={ contentClientIds }
								onSwitchToListView={ switchToListView }
								hasListViewTab={ hasListViewTab }
							/>
							<InspectorControls.Slot group="content" />
						</>
					);
				}

				if ( tab.name === TAB_LIST_VIEW.name ) {
					return (
						<>
							<InspectorControls.Slot
								group="list"
								ref={ listViewRef }
							/>
							<ListViewContentPopover
								listViewRef={ listViewRef }
							/>
						</>
					);
				}

				if ( tab.name === TAB_SETTINGS.name ) {
					return (
						<SettingsTab showAdvancedControls={ !! blockName } />
					);
				}

				if ( tab.name === TAB_STYLES.name ) {
					return (
						<StylesTab
							blockName={ blockName }
							clientId={ clientId }
							hasBlockStyles={ hasBlockStyles }
							isSectionBlock={ isSectionBlock }
							contentClientIds={ contentClientIds }
						/>
					);
				}

				return null;
			} }
		</TabPanel>
	);
	// kubio end
}
