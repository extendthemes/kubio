/**
 * WordPress dependencies
 */
import { createSlotFill } from '@wordpress/components';
import { useDispatch, useRegistry, useSelect } from '@wordpress/data';
import { useEffect } from '@wordpress/element';
import { STORE_NAME } from '../../store/constants';

/**
 * Internal dependencies
 */
import {
	useGetGlobalSessionProp,
	useGlobalSessionProp,
} from '@kubio/editor-data';
import { InserterSidebar } from '../secondary-sidebar/inserter-sidebar';
import { NavigationAddElementButton } from './navigation-add-element';
import { NavigationAIButton } from './navigation-ai';
import { NavigationBackToWP } from './navigation-back-to-wp';
import { NavigationBackgroundGradient } from './navigation-bg-container';
import { NavigationBlockSettings } from './navigation-block-settings';
import { NavigationGeneralStyle } from './navigation-general-style';
import { NavigationGeneralStylePanel } from './navigation-general-style/panel';
import NavigationPanel from './navigation-panel';
import { NavigationStructureButton } from './navigation-structure';
import { NavigationTemplateGallery } from './navigation-template-gallery';
import NavigationToggle from './navigation-toggle';

import { NavigationBlockSettingsPanel } from './navigation-block-settings/panel';
import { NavigationStructurePanel } from './navigation-structure/panel';
import { useBlockSelectionChanged } from '@kubio/core';
import { useShowBlockSettingsOnSelect } from '@kubio/core-hooks';
import {
	ADD_ELEMENT_PANEL,
	BLOCKS_LIST_VIEW,
	DEFAULT_PANEL,
} from './constants';
import { KEEP_BLOCK_SETTINGS_SESSION_PROP } from '@kubio/constants';
import { NavigationSiteSettingsButton } from './navigation-site-settings';
import { NavigationSiteSettingsPanel } from './navigation-site-settings/panel';

export { NavigationPanelFrame } from './navigation-panel-frame';

export const { Fill: NavigationPanelFill, Slot: NavigationPanelSlot } =
	createSlotFill( 'EditSiteNavigationPanelPreview' );

export default function NavigationSidebar() {
	const { currentActiveButton, keepOnBlockChange } = useSelect(
		( select ) => {
			const {
				getKubioNavigationActiveButton,
				getKubioNavigationKeepOnBlockChange,
			} = select( STORE_NAME );

			return {
				currentActiveButton: getKubioNavigationActiveButton(),
				keepOnBlockChange: getKubioNavigationKeepOnBlockChange(),
			};
		},
		[]
	);

	const { setKubioNavigationActiveButton } = useDispatch( STORE_NAME );
	const registry = useRegistry();

	const activePanel = currentActiveButton || DEFAULT_PANEL;

	const hasSelectedBlock = useSelect( ( select ) => {
		const clientId =
			select( 'core/block-editor' ).getSelectedBlockClientId();
		if ( ! clientId ) {
			return false;
		}

		return !! select( 'core/block-editor' ).getBlock( clientId );
	}, [] );

	const isReady = useGetGlobalSessionProp( 'ready' );

	// Settings > Editor Settings: a selected block opens its settings ( on for the sites that had Kubio, like the old
	// inspector ); the tab stays ( e.g. Style while going from block to block )
	const [ alwaysShowBlockSettings ] = useShowBlockSettingsOnSelect();

	// opened by hand, the block settings stay on for the next selections, like the option above, for this page load:
	// a session value, the saved option is not changed; a reload, the option's switch or a second click on the toolbar's settings button reset it
	// ( user, 2026-11-20 )
	const [ keepBlockSettings, setKeepBlockSettings ] = useGlobalSessionProp(
		KEEP_BLOCK_SETTINGS_SESSION_PROP,
		false
	);
	useEffect( () => {
		if ( currentActiveButton === 'block-settings' && hasSelectedBlock ) {
			setKeepBlockSettings( true );
		}
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [ currentActiveButton, hasSelectedBlock ] );

	const showBlockSettingsOnSelect =
		alwaysShowBlockSettings || keepBlockSettings;
	const blockInspectorTab = useSelect(
		( select ) => select( STORE_NAME ).getBlockInspectorTab(),
		[]
	);

	useBlockSelectionChanged(
		( selectedClientId ) => {
			// a block dropped from the Add panel is selected, the panel stays open for the next one ( user, 2026-11-20;
			// use-on-block-drop marks the drop )
			if (
				currentActiveButton === ADD_ELEMENT_PANEL &&
				selectedClientId &&
				registry
					.select( 'core/block-editor' )
					.wasBlockJustInserted(
						selectedClientId,
						'kubio-inserter-drop'
					)
			) {
				return;
			}
			// the blocks list view stays open: a click on one of its rows ( or on a block, with the list open ) selects
			// the block, the list shows it ( user, 2026-11-20 )
			if (
				activePanel === DEFAULT_PANEL &&
				registry
					.select( STORE_NAME )
					.getOpenedNestedSidebar( DEFAULT_PANEL ) ===
					BLOCKS_LIST_VIEW
			) {
				return;
			}
			if ( showBlockSettingsOnSelect && selectedClientId ) {
				// already open: the panel follows the selection, the tab stays
				if ( currentActiveButton !== 'block-settings' ) {
					setKubioNavigationActiveButton( 'block-settings', {
						tab: blockInspectorTab,
					} );
				}
				return;
			}

			if (
				currentActiveButton === 'block-settings' &&
				! keepOnBlockChange
			) {
				setKubioNavigationActiveButton( null );
			}
		},
		[
			currentActiveButton,
			keepOnBlockChange,
			showBlockSettingsOnSelect,
			blockInspectorTab,
		]
	);

	if ( ! isReady ) {
		return <></>;
	}

	return (
		<>
			<NavigationBackgroundGradient className="edit-site-navigation-buttons">
				<div className="edit-site-navigation-buttons-top">
					<NavigationStructureButton name="structure" />
					<NavigationAddElementButton name="add-element" />
					<NavigationAIButton />
					<NavigationTemplateGallery />
					<hr />
					<NavigationToggle name="pages" />
					<NavigationGeneralStyle name="general-style" />
					<NavigationSiteSettingsButton name="site-settings" />
					{ hasSelectedBlock && (
						<>
							<hr />
							<NavigationBlockSettings name="block-settings" />
						</>
					) }
				</div>
				<div className="edit-site-navigation-buttons-bottom">
					<hr />
					<NavigationBackToWP />
				</div>
			</NavigationBackgroundGradient>
			<NavigationPanelFill>
				<NavigationStructurePanel
					hidden={ activePanel !== 'structure' }
					name="structure"
				/>
				{ activePanel === 'pages' && (
					<NavigationPanel isOpen={ true } />
				) }
				{ activePanel === 'add-element' && <InserterSidebar /> }
				{ activePanel === 'general-style' && (
					<NavigationGeneralStylePanel name="general-style" />
				) }
				{ activePanel === 'block-settings' && (
					<NavigationBlockSettingsPanel />
				) }
				{ activePanel === 'site-settings' && (
					<NavigationSiteSettingsPanel name="site-settings" />
				) }
			</NavigationPanelFill>
		</>
	);
}
