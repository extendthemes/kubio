// defaults and polyfills
// eslint-disable-next-line no-undef
window = self;
// eslint-disable-next-line no-undef
top = self;
const kubioNoop = function () {};

document = {
	createElement() {
		return {
			style: [],
			setAttribute: kubioNoop,
			attachEvent: kubioNoop,
			appendChild: kubioNoop,
		};
	},
	createTextNode: kubioNoop,
	attachEvent: kubioNoop,
	addEventListener: kubioNoop,
	querySelectorAll() {
		return [];
	},
};
const emptyNodeStructure = {
	addEventListener: kubioNoop,
	appendChild: kubioNoop,
	querySelectorAll() {
		return [];
	},
	querySelector() {
		return null;
	},
};
document.head = emptyNodeStructure;
document.body = emptyNodeStructure;

// wp imported scripts need to load kubio-style-manager
// {{{importScriptsPlaceholder}}}

const fonts = {};

// eslint-disable-next-line no-undef
wp.hooks.addAction(
	'kubio.google-fonts.load',
	'kubio.google-fonts.load',
	function ( nextFonts ) {
		nextFonts.forEach( function ( font ) {
			fonts[ font.family ] = fonts[ font.family ] || [];
			// eslint-disable-next-line no-undef
			fonts[ font.family ] = lodash.uniq(
				fonts[ font.family ].concat( font.variants )
			);
		} );
	}
);

const createRenderer = function ( payload ) {
	// eslint-disable-next-line no-undef
	return new kubio.styleManager.BlockStyleRender(
		// eslint-disable-next-line no-undef
		lodash.omit( payload.data, 'dynamicStyle' ),
		payload.parentDetails,
		payload.canUseHtml,
		payload.document || null
	);
};

const renderStyle = function ( payload ) {
	// eslint-disable-next-line no-undef
	const dynamicStyle = lodash.get( payload.data, 'dynamicStyle', {} );
	const renderer = createRenderer( payload );

	const styleRef = renderer.model ? renderer.model.styleRef : null;
	const localId = renderer.model ? renderer.model.id : null;

	return {
		css: renderer.export(),
		dynamicRules: renderer.exportDynamicStyle( dynamicStyle ),
		styleRef,
		localId,
		responseHash: payload.hash,
		fonts: Object.keys( fonts ).map( ( family ) => ( {
			family,
			variants: fonts[ family ],
		} ) ),
	};
};

// only the dynamic rules, used by blocks with dynamic styles that render the main style separately
const renderDynamicStyle = function ( payload ) {
	// eslint-disable-next-line no-undef
	const dynamicStyle = lodash.get( payload.data, 'dynamicStyle', {} );
	const renderer = createRenderer( payload );

	return {
		dynamicRules: renderer.exportDynamicStyle( dynamicStyle ),
		styleRef: renderer.model ? renderer.model.styleRef : null,
	};
};

// actual web worker runner
// eslint-disable-next-line no-undef
self.addEventListener( 'message', ( event ) => {
	const action = event.data.action;
	const hash = event.data.hash;
	const payload = lodash.isObject( event.data.payload )
		? event.data.payload
		: JSON.parse( event.data.payload );

	let response = null;

	// always answer, otherwise the request waits forever in the main thread
	try {
		switch ( action ) {
			case 'EXPORT_CSS':
				response = renderStyle( payload );
				break;
			case 'EXPORT_DYNAMIC_CSS':
				response = renderDynamicStyle( payload );
				break;
			case 'EXPORT_GLOBAL_CSS':
				// eslint-disable-next-line no-undef
				response = new kubio.styleManager.GlobalStyleRender(
					payload.data
				).export( payload.dynamicStyle || null );
				break;
			case 'TEST':
				response = 'test';
				break;
		}
	} catch ( e ) {
		// eslint-disable-next-line no-undef
		self.postMessage( {
			hash,
			error: String( ( e && e.stack ) || e ),
		} );
		return;
	}

	// eslint-disable-next-line no-undef
	self.postMessage( {
		hash,
		payload: response,
	} );
} );

// eslint-disable-next-line no-undef
self.postMessage( 'WORKER_LOADED' );
