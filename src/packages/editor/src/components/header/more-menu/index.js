/**
 * WordPress dependencies
 */
import { STORE_KEY } from '@kubio/constants';
import {
	DropdownMenu,
	MenuGroup,
	MenuItem,
	Modal,
} from '@wordpress/components';
import { useDispatch, useSelect } from '@wordpress/data';
import { useCallback, useRef, useState } from '@wordpress/element';
import { __, _x, sprintf } from '@wordpress/i18n';
import { check, moreVertical } from '@wordpress/icons';
import { ActionItem } from '@wordpress/interface';
import _, { noop } from 'lodash';
/**
 * Internal dependencies
 */
import { setAIKey, useAIServiceInfo, useIsAIConnected } from '@kubio/ai';
import { useKubioCloudConnect } from '@kubio/core';
import { useUIVersion } from '@kubio/core-hooks';
import FeatureToggle from '../feature-toggle';
import { AI_IN_PRO, getShowInternalFeatures } from '@kubio/utils';
import { useIsAISetupComplete } from '../../ai/hooks/use-is-ai-setup-complete';
import { PreferencesMenuItem } from '../preferences-menu-item';
import { useExportAiStructure } from './use-export-ai-structure';
const POPOVER_PROPS = {
	className: 'edit-site-more-menu__content',
	position: 'bottom left',
};
const TOGGLE_PROPS = {
	tooltipPosition: 'bottom',
};

const MoreMenu = () => {
	const {
		isGutentagDebug,
		baseUrl,
		currentPage,
		hasBlockSelected,
		isAICapabilityEnabled,
	} = useSelect( ( select ) => {
		const {
			isGutentagDebug: isDebug = _.noop,
			getPage = _.noop,
			isAICapabilityEnabled: isAIEnabled,
		} = select( STORE_KEY ) || {};
		const { url } =
			select( 'core' ).getEntityRecord( 'root', 'site' ) || {};
		return {
			isGutentagDebug: isDebug(),
			currentPage: getPage(),
			baseUrl: url,
			hasBlockSelected:
				!! select( 'core/block-editor' ).getSelectedBlockClientId(),
			isAICapabilityEnabled: isAIEnabled(),
		};
	}, [] );

	const onCloseRef = useRef( noop );

	const openThemeCustomizer = () => {
		const link = currentPage?.link;
		const encodedLink = encodeURIComponent( link );
		const win = window.open(
			`${ baseUrl }/wp-admin/customize.php?url=${ encodedLink }`
		);
		win.focus();
	};

	const { toggleGutentagDebug } = useDispatch( STORE_KEY );
	const { onExportAiStructure } = useExportAiStructure();
	const showInternalFeatures = getShowInternalFeatures();
	let kubioInternalMenu = <></>;
	if ( showInternalFeatures ) {
		kubioInternalMenu = (
			<>
				<MenuItem
					icon={ isGutentagDebug && check }
					isSelected={ isGutentagDebug }
					onClick={ () => toggleGutentagDebug( ! isGutentagDebug ) }
					role="menuitemcheckbox"
				>
					{ __( 'Toggle Kubio debug', 'kubio' ) }
				</MenuItem>
				<MenuItem
					onClick={ onExportAiStructure }
					role="menuitemcheckbox"
				>
					{ __( 'Export AI structure', 'kubio' ) }
				</MenuItem>
			</>
		);
	}

	const { uiVersion, setUIVersion } = useUIVersion();
	const { openSidebar, toggleAICapabilities } = useDispatch( STORE_KEY );

	const toggleUIVersion = () => {
		const nextUIVersion = uiVersion === 2 ? 1 : 2;
		setUIVersion( nextUIVersion );
		if ( nextUIVersion === 2 ) {
			openSidebar( hasBlockSelected ? `block-inspector` : `document` );
		}
	};

	const [ aiSetupModal, aiSetup ] = useIsAISetupComplete();

	const [ isAIConnected, setIsAIConnected ] = useIsAIConnected();

	const toggleAI = useCallback( () => {
		const next = ! isAICapabilityEnabled;
		toggleAICapabilities( next );

		if ( next && ! isAIConnected ) {
			aiSetup();
			onCloseRef.current();
		}
	}, [
		aiSetup,
		isAICapabilityEnabled,
		isAIConnected,
		toggleAICapabilities,
	] );

	const uiToggleLabel =
		uiVersion === 1
			? __( 'Switch to Kubio Editor layout', 'kubio' )
			: __( 'Switch to WordPress Editor layout', 'kubio' );

	const uiToggleInfo =
		uiVersion === 1
			? __(
					'Switch to the new Kubio editor layout for a more friendly editing experience',
					'kubio'
			  )
			: __(
					'Switch to the WordPress editor layout to have the default editing experience',
					'kubio'
			  );

	const aiToggleLabel = isAICapabilityEnabled
		? __( 'Disable Kubio AI capabilities', 'kubio' )
		: __( 'Enable Kubio AI capabilities', 'kubio' );

	const aiToggleInfo = isAICapabilityEnabled
		? __( 'Hide Kubio AI buttons in editors interface', 'kubio' )
		: __( 'Show Kubio AI buttons in editors interface', 'kubio' );

	const [ aiInfo ] = useAIServiceInfo();

	const onDisconnectAI = useCallback( () => {
		setIsAIConnected( false );
		setAIKey( '' );
	}, [ setIsAIConnected ] );

	let connectToCloud = <></>;

	const showInternalFeaturesCloud = getShowInternalFeatures( 'cloud' );

	if ( showInternalFeaturesCloud ) {
		const [
			apiData,
			connectToKubioCloud,
			disconnectFromKubioCloud,
			// eslint-disable-next-line react-hooks/rules-of-hooks
		] = useKubioCloudConnect();

		connectToCloud = (
			<MenuGroup label={ 'Kubio Cloud' }>
				{ apiData.status !== 'connected' ? (
					<MenuItem
						iconPosition={ 'left' }
						onClick={ connectToKubioCloud }
						info={ __(
							'Connect this site to Kubio Cloud',
							'kubio'
						) }
					>
						{ __( 'Connect to Kubio Cloud', 'kubio' ) }
					</MenuItem>
				) : (
					<MenuItem
						onClick={ disconnectFromKubioCloud }
						iconPosition={ 'left' }
						info={
							<span
								dangerouslySetInnerHTML={ {
									__html: sprintf(
										// translators: %s is Kubio Cloud the account email
										__(
											'Currently connected as %s',
											'kubio'
										),
										`<strong><em>${ apiData.email }</em></strong>`
									),
								} }
							></span>
						}
					>
						{ __( 'Disconnect from Kubio Cloud', 'kubio' ) }
					</MenuItem>
				) }
			</MenuGroup>
		);
	}

	let AIMenuGroup;

	if ( ! AI_IN_PRO ) {
		AIMenuGroup = (
			<MenuGroup label={ 'Kubio AI' }>
				<MenuItem
					onClick={ toggleAI }
					iconPosition={ 'left' }
					info={ aiToggleInfo }
				>
					{ aiToggleLabel }
				</MenuItem>
				{
				}
			</MenuGroup>
		);
	}
	return (
		<>
			{ aiSetupModal }
			<DropdownMenu
				className="edit-site-more-menu"
				icon={ moreVertical }
				label={ __( 'More tools & options', 'kubio' ) }
				popoverProps={ POPOVER_PROPS }
				toggleProps={ TOGGLE_PROPS }
			>
				{ ( { onClose } ) => {
					onCloseRef.current = onClose;

					return (
						<>
							{ connectToCloud }
							{ AIMenuGroup }
							<MenuGroup label={ _x( 'View', 'noun', 'kubio' ) }>
								<MenuItem
									onClick={ toggleUIVersion }
									info={ uiToggleInfo }
								>
									{ uiToggleLabel }
								</MenuItem>

								<FeatureToggle
									feature="focusMode"
									label={ __( 'Spotlight mode', 'kubio' ) }
									info={ __(
										'Focus on one block at a time',
										'kubio'
									) }
									messageActivated={ __(
										'Spotlight mode activated',
										'kubio'
									) }
									messageDeactivated={ __(
										'Spotlight mode deactivated',
										'kubio'
									) }
								/>

								{ kubioInternalMenu }

								<MenuItem onClick={ openThemeCustomizer }>
									{ __( 'Open theme customizer', 'kubio' ) }
								</MenuItem>

								<ActionItem.Slot
									name="kubio/edit-site/plugin-more-menu"
									label={ __( 'Plugins', 'kubio' ) }
									as={ [ MenuGroup, MenuItem ] }
									fillProps={ { onClick: onClose } }
								/>
								{ KUBIO_ENV.ENABLE_PREFERENCES_MODAL && (
									<PreferencesMenuItem />
								) }
							</MenuGroup>
							{ /* <ToolsMoreMenuGroup.Slot fillProps={{ onClose }} /> */ }
						</>
					);
				} }
			</DropdownMenu>
		</>
	);
};

export default MoreMenu;
