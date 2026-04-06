import { initFirebaseData } from '@kubio/block-patterns';
import {
	fetchLinkSuggestions,
	reactRender,
	registerTemplateStore,
} from '@kubio/core';
import { dispatch } from '@wordpress/data';
import {
	__experimentalRegisterExperimentalCoreBlocks,
	__experimentalGetCoreBlocks,
	registerCoreBlocks,
} from '@wordpress/block-library';
import { StrictMode } from '@wordpress/element';
import { addAction } from '@wordpress/hooks';
import './components/third-party-plugins/filters';
import '@wordpress/notices';
import { isFunction } from 'lodash';
import Editor from './components/editor';
import SidebarArea from './components/sidebar/sidebar-area';
import {
	registerSidebarArea,
	registerSubSidebarArea,
} from './components/sidebar/sidebars-registry';
import SubSidebarArea from './components/sidebar/subsidebar-area';
import './hooks';
import registerEditSiteStore from './store';
import {
	store as editorStore,
	privateApis as editorPrivateApis,
} from '@wordpress/editor';
import './components/ai/filters';
import _ from 'lodash';
import { unlock } from './lock-unlock';

import { getBackendData, wpVersionCompare } from '@kubio/utils';
import {
	registerLegacyWidgetBlock,
	registerWidgetGroupBlock,
} from '@wordpress/widgets';
let registerCoreBlockBindingsSources;

try {
	const {
		registerCoreBlockBindingsSources: registerCoreBlockBindingsSources_,
	} = unlock?.( editorPrivateApis ) || {};
	registerCoreBlockBindingsSources = registerCoreBlockBindingsSources_;
} catch ( e ) {
	console.error( e );
}
const isWp67 = wpVersionCompare( '6.7', '>=' );
const isWp68 = wpVersionCompare( '6.8', '>=' );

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
	const coreBlocks = __experimentalGetCoreBlocks?.()?.filter?.(
		( { name } ) => name !== 'core/freeform'
	);
	if ( _.isEmpty( coreBlocks ) ) {
		registerCoreBlocks?.();
	} else {
		registerCoreBlocks?.( coreBlocks );
	}

	if ( isWp67 ) {
		// bootstrapBlockBindingsSourcesFromServer?.(
		// 	settings?.blockBindingsSources
		// );

		registerCoreBlockBindingsSources?.();
	}

	if ( isWp68 ) {
		try {
			dispatch( 'core/blocks' ).setFreeformFallbackBlockName(
				'core/html'
			);
			registerLegacyWidgetBlock( { inserter: false } );
			registerWidgetGroupBlock( { inserter: false } );
		} catch ( e ) {
			console.error( e );
		}
	}
	// initializing the firebase data before defining the register functions reduces stress on store
	// data is queued in preregisteredPatterns and preregisteredCategories
	initFirebaseData();

	if ( isFunction( __experimentalRegisterExperimentalCoreBlocks ) ) {
		__experimentalRegisterExperimentalCoreBlocks( {
			enableFSEBlocks: true,
		} );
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
}

export { default as __experimentalFullscreenModeClose } from './components/header/fullscreen-mode-close';
export {
	registerEditSiteStore,
	registerSidebarArea,
	registerSubSidebarArea,
	SidebarArea,
	SubSidebarArea,
};
