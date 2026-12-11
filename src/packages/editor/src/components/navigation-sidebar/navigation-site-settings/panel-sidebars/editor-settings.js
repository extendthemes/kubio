import { KEEP_BLOCK_SETTINGS_SESSION_PROP, STORE_KEY } from '@kubio/constants';
import {
	ControlNotice,
	RangeControl,
	SeparatorHorizontalLine,
	ToggleControl,
} from '@kubio/controls';
import { useKubioCloudConnect } from '@kubio/core';
import {
	CANVAS_DESKTOP_WIDTH_DEFAULT,
	CANVAS_DESKTOP_WIDTH_MAX,
	CANVAS_DESKTOP_WIDTH_MIN,
	useCanvasDesktopWidth,
	useEditPostContentInTemplates,
	useFitCanvasToScreen,
	useNaturalDrag,
	useShowBlockSettingsOnSelect,
} from '@kubio/core-hooks';
import { useGlobalSessionProp } from '@kubio/editor-data';
import { getShowInternalFeatures } from '@kubio/utils';
import { Button, Modal, Notice, PanelBody } from '@wordpress/components';
import { useDispatch, useSelect } from '@wordpress/data';
import { createInterpolateElement, useState } from '@wordpress/element';
import { __, sprintf } from '@wordpress/i18n';
import { useExportAiStructure } from '../../../header/more-menu/use-export-ai-structure';
import { PreferencesTabs } from '../../../header/preferences-menu-item/preferences-tabs';

// the internal builds: connect the site to Kubio Cloud ( a hook, only rendered when the cloud internals are on )
const KubioCloudConnection = () => {
	const [ apiData, connectToKubioCloud, disconnectFromKubioCloud ] =
		useKubioCloudConnect();

	if ( apiData.status !== 'connected' ) {
		return (
			<Button
				variant="secondary"
				className="kubio-button-100 kubio-editor-settings__button"
				onClick={ connectToKubioCloud }
			>
				{ __( 'Connect to Kubio Cloud', 'kubio' ) }
			</Button>
		);
	}

	return (
		<>
			<ControlNotice
				showLabel={ false }
				content={ createInterpolateElement(
					sprintf(
						// translators: %s: the Kubio Cloud account email
						__(
							'Kubio Cloud: connected as <strong>%s</strong>',
							'kubio'
						),
						apiData.email
					),
					{ strong: <strong /> }
				) }
			/>
			<Button
				variant="secondary"
				isDestructive
				className="kubio-button-100 kubio-editor-settings__button"
				onClick={ disconnectFromKubioCloud }
			>
				{ __( 'Disconnect from Kubio Cloud', 'kubio' ) }
			</Button>
		</>
	);
};

// the internal builds: the Kubio debug and the AI structure export
const InternalTools = () => {
	const isGutentagDebug = useSelect(
		( select ) => select( STORE_KEY ).isGutentagDebug?.(),
		[]
	);
	const { toggleGutentagDebug } = useDispatch( STORE_KEY );
	const { onExportAiStructure } = useExportAiStructure();

	return (
		<>
			<ToggleControl
				label={ __( 'Kubio debug', 'kubio' ) }
				value={ !! isGutentagDebug }
				onChange={ ( next ) => toggleGutentagDebug( next ) }
			/>
			<Button
				variant="secondary"
				className="kubio-button-100 kubio-editor-settings__button"
				onClick={ onExportAiStructure }
			>
				{ __( 'Export AI structure', 'kubio' ) }
			</Button>
		</>
	);
};

/**
 * General > Editor > Block editing: the block settings on selection, the preferences. No theme customizer link:
 * Kubio replaces the customizer only on its own themes, the others keep the WordPress links to it ( user, 2026-11-04 ).
 */
export const EditorGeneralSettings = () => {
	const [ showBlockSettingsOnSelect, setShowBlockSettingsOnSelect ] =
		useShowBlockSettingsOnSelect();
	// the block settings opened by hand stay on for this page load ( navigation-sidebar ): told here while that differs
	// from the switch; the switch goes back to the saved option ( user, 2026-11-20 )
	const [ keepBlockSettings, setKeepBlockSettings ] = useGlobalSessionProp(
		KEEP_BLOCK_SETTINGS_SESSION_PROP,
		false
	);
	const onShowBlockSettingsChange = ( value ) => {
		setKeepBlockSettings( false );
		setShowBlockSettingsOnSelect( value );
	};
	const [ showPreferences, setShowPreferences ] = useState( false );

	return (
		<PanelBody>
			<div className="kubio-editor-settings">
				<ToggleControl
					label={ __(
						'Always show block settings on selection',
						'kubio'
					) }
					value={ showBlockSettingsOnSelect }
					onChange={ onShowBlockSettingsChange }
				/>
				{ ! showBlockSettingsOnSelect && keepBlockSettings && (
					<Notice
						className="kubio-editor-settings__session-notice"
						status="warning"
						isDismissible={ false }
					>
						{ __(
							'You opened the block settings, so they stay open on selection until you reload the page or turn this option on and off.',
							'kubio'
						) }
					</Notice>
				) }
				<ControlNotice
					className="notice-general-settings no-padding"
					content={ __(
						'Selecting a block opens its settings in the left panel, instead of the page structure.',
						'kubio'
					) }
				/>
				{ KUBIO_ENV.ENABLE_PREFERENCES_MODAL && (
					<>
						<SeparatorHorizontalLine fit />
						<Button
							variant="secondary"
							className="kubio-button-100 kubio-editor-settings__button"
							onClick={ () => setShowPreferences( true ) }
						>
							{ __( 'Preferences', 'kubio' ) }
						</Button>
					</>
				) }
			</div>
			{ showPreferences && (
				<Modal
					shouldCloseOnClickOutside={ false }
					shouldCloseOnEsc={ false }
					isDismissible={ true }
					title={ __( 'Preferences', 'kubio' ) }
					className="interface-preferences-modal"
					onRequestClose={ () => setShowPreferences( false ) }
				>
					<PreferencesTabs />
				</Modal>
			) }
		</PanelBody>
	);
};

/**
 * General > Editor > Canvas: what the canvas shows and how it can be edited ( the post content in templates, the canvas
 * fit and width, spotlight mode, the natural drag ).
 */
export const EditorCanvasSettings = () => {
	const isSpotlightMode = useSelect(
		( select ) => select( STORE_KEY ).isFeatureActive( 'focusMode' ),
		[]
	);
	const { toggleFeature } = useDispatch( STORE_KEY );
	const [ editPostContentInTemplates, setEditPostContentInTemplates ] =
		useEditPostContentInTemplates();
	const [ fitCanvasToScreen, setFitCanvasToScreen ] = useFitCanvasToScreen();
	const [ canvasDesktopWidth, setCanvasDesktopWidth ] =
		useCanvasDesktopWidth();
	const [ naturalDrag, setNaturalDrag ] = useNaturalDrag();

	return (
		<PanelBody>
			<div className="kubio-editor-settings">
				<ToggleControl
					label={ __( 'Edit post content in templates', 'kubio' ) }
					value={ editPostContentInTemplates }
					onChange={ setEditPostContentInTemplates }
				/>
				<ControlNotice
					className="notice-general-settings no-padding"
					content={ __(
						"Edit a post's content right in its template, like a page. When off, it shows as a preview.",
						'kubio'
					) }
				/>
				<SeparatorHorizontalLine fit />
				<ToggleControl
					label={ __( 'Fit the canvas to the screen', 'kubio' ) }
					value={ fitCanvasToScreen }
					onChange={ setFitCanvasToScreen }
				/>
				{ fitCanvasToScreen && (
					// typed values are not capped while typing ( 1 on the way to 1280 would jump to 1024 ): the
					// width is kept in range where it is used. A 1px step: the steps count from the min ( 1024 ),
					// a 10px one turned 1800 into 1804
					<RangeControl
						label={ __( 'Desktop canvas width', 'kubio' ) }
						value={ canvasDesktopWidth }
						onChange={ setCanvasDesktopWidth }
						min={ CANVAS_DESKTOP_WIDTH_MIN }
						max={ CANVAS_DESKTOP_WIDTH_MAX }
						step={ 1 }
						decimals={ 0 }
						capMin={ false }
						defaultSliderValue={ CANVAS_DESKTOP_WIDTH_DEFAULT }
					/>
				) }
				<ControlNotice
					className="notice-general-settings no-padding"
					content={ __(
						'On a small screen, the desktop view is laid out at the desktop canvas width and scaled down to fit, so it keeps the desktop layout.',
						'kubio'
					) }
				/>
				<SeparatorHorizontalLine fit />
				<ToggleControl
					label={ __( 'Spotlight mode', 'kubio' ) }
					value={ !! isSpotlightMode }
					onChange={ () => toggleFeature( 'focusMode' ) }
				/>
				<ControlNotice
					className="notice-general-settings no-padding"
					content={ __(
						'Focus on one block at a time: the other blocks are faded.',
						'kubio'
					) }
				/>
				<SeparatorHorizontalLine fit />
				<ToggleControl
					label={ __( 'Natural drag', 'kubio' ) }
					value={ naturalDrag }
					onChange={ setNaturalDrag }
				/>
				<ControlNotice
					className="notice-general-settings no-padding"
					content={ __(
						'Drag a selected block by itself: it follows the pointer. When off, blocks are moved with the drag handle in their toolbar.',
						'kubio'
					) }
				/>
			</div>
		</PanelBody>
	);
};

/**
 * General > Editor > Internal tools ( the internal builds ): the Kubio debug, the AI structure export, Kubio Cloud.
 */
export const EditorInternalTools = () => (
	<PanelBody>
		<div className="kubio-editor-settings">
			<InternalTools />
			{ getShowInternalFeatures( 'cloud' ) && <KubioCloudConnection /> }
		</div>
	</PanelBody>
);
