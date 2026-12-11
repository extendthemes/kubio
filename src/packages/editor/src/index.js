import { initFirebaseData } from '@kubio/block-patterns';
import {
	fetchLinkSuggestions,
	reactRender,
	registerTemplateStore,
} from '@kubio/core';
import {
	// eslint-disable-next-line @wordpress/no-unsafe-wp-apis
	__experimentalGetCoreBlocks,
	// eslint-disable-next-line @wordpress/no-unsafe-wp-apis
	__experimentalRegisterExperimentalCoreBlocks,
	registerCoreBlocks,
} from '@wordpress/block-library';
import { getBlockType, setDefaultBlockName } from '@wordpress/blocks';
import { dispatch } from '@wordpress/data';
import { privateApis as editorPrivateApis } from '@wordpress/editor';
import { StrictMode } from '@wordpress/element';
import { addAction, doAction } from '@wordpress/hooks';
import '@wordpress/notices';
import { isEmpty, isFunction } from 'lodash';
import './components/ai/filters';
import Editor from './components/editor';

import './components/third-party-plugins/filters';
import './hooks';
import { unlock } from './lock-unlock';
import registerEditSiteStore from './store';

import {
	registerLegacyWidgetBlock,
	registerWidgetGroupBlock,
} from '@wordpress/widgets';
import { addAdditionalNestedSidebar } from './components/nested-sidebar';
let registerCoreBlockBindingsSources;

try {
	const {
		registerCoreBlockBindingsSources: registerCoreBlockBindingsSources_,
	} = unlock?.( editorPrivateApis ) || {};
	registerCoreBlockBindingsSources = registerCoreBlockBindingsSources_;
} catch ( e ) {
	// eslint-disable-next-line no-console
	console.error( e );
}

/**
 * Initializes the site editor screen.
 *
 * @param {string} id       ID of the root element to render the screen in.
 * @param {Object} settings Editor settings.
 */
export function initialize( id, settings ) {
	registerTemplateStore();
	settings.__experimentalFetchLinkSuggestions = fetchLinkSuggestions;
	settings.__experimentalSpotlightEntityBlocks = [ 'core/template-part' ];

	const searchParams = new URLSearchParams( window.location.search );
	settings.isGutentagDebug = !! searchParams.get( 'kubio-debug' );
	const initialState = settings.state;
	delete settings.state;
	initialState.settings = settings;
	window._wpCollaborationEnabled = false;
	const coreBlocks = __experimentalGetCoreBlocks?.()?.filter?.(
		( { name } ) => name !== 'core/freeform'
	);

	if ( isEmpty( coreBlocks ) ) {
		registerCoreBlocks?.();
	} else {
		registerCoreBlocks?.( coreBlocks );
	}

	registerCoreBlockBindingsSources?.();

	try {
		dispatch( 'core/blocks' ).setFreeformFallbackBlockName( 'core/html' );
		registerLegacyWidgetBlock( { inserter: false } );
		registerWidgetGroupBlock( { inserter: false } );
	} catch ( e ) {
		// eslint-disable-next-line no-console
		console.error( e );
	}
	// initializing the firebase data before defining the register functions reduces stress on store
	// data is queued in preregisteredPatterns and preregisteredCategories
	initFirebaseData();

	if ( isFunction( __experimentalRegisterExperimentalCoreBlocks ) ) {
		__experimentalRegisterExperimentalCoreBlocks( {
			enableFSEBlocks: true,
		} );
	}

	// the Kubio text is the default block in the Kubio editor ( registerCoreBlocks sets core/paragraph ): Add before /
	// after, the side inserter of an empty block, the / search, the appender at the end ( user, 2026-11-18 )
	if ( getBlockType( 'kubio/text' ) ) {
		setDefaultBlockName( 'kubio/text' );
	}

	const EditorComponent = Editor;

	if ( settings.wpVersion ) {
		document.body.classList.add(
			`kubio-wp-` + settings.wpVersion.replace( '.', '-' )
		);
	}

	registerEditSiteStore( initialState );
	reactRender(
		<StrictMode>
			<EditorComponent initialSettings={ initialState.settings } />
		</StrictMode>,
		document.getElementById( id )
	);

	window.kubioToggleDebug = ( value ) => {
		// eslint-disable-next-line no-undef
		wp.data.dispatch( 'kubio/edit-site' ).toggleGutentagDebug( value );
	};

	top.kubioStartTime = performance.now();
	addAction(
		'kubio.editor.page-changed',
		'kubio/editor/page-changed/restart-performance-timer',
		() => {
			top.kubioStartTime = performance.now();
		}
	);
	doAction( 'kubio.editor.initialized' );
}

export { default as __experimentalFullscreenModeClose } from './components/header/fullscreen-mode-close';

export { addAdditionalNestedSidebar, registerEditSiteStore };
