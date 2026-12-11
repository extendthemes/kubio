import { STORE_KEY } from '@kubio/constants';
import { OwnerDocumentContext } from '@kubio/core';
import {
	useCurrentPageBodyClasses,
	useGetGlobalSessionProp,
	useGlobalSessionProp,
	useSetGlobalSessionProp,
} from '@kubio/editor-data';
import { removeStyleManager } from '@kubio/style-manager';
import { useMergeRefs } from '@wordpress/compose';
import { useSelect } from '@wordpress/data';
import {
	createPortal,
	forwardRef,
	useCallback,
	useEffect,
	useMemo,
	useRef,
	useState,
} from '@wordpress/element';
import { __ } from '@wordpress/i18n';
import { each, noop, uniq } from 'lodash';
import { cloneEvent } from './clone-event';
const BODY_CLASS_NAME = 'editor-styles-wrapper';
const BLOCK_PREFIX = 'wp-block';
const CLASSIC_GUTENBERG_STYLE_ID = 'wp-editor-classic-layout-styles';

/**
 * Moves the font faces of a stylesheet copied in the canvas to a style of their own. With font faces and media queries
 * in one sheet, Chrome rebuilds all the font faces of the canvas on every change of its width ( the fonts load again
 * and all the text is laid out again, on each frame of the device switch ): the copied wp-admin css bundle
 * ( load-styles.php ) has the dashicons font face next to ~280 media queries.
 *
 * @param {HTMLLinkElement|HTMLStyleElement} node The copied stylesheet element, in the canvas.
 */
function moveFontFacesToOwnStyle( node ) {
	const { MEDIA_RULE, FONT_FACE_RULE } =
		node.ownerDocument.defaultView.CSSRule;
	const move = () => {
		let rules;
		try {
			rules = Array.from( node.sheet?.cssRules || [] );
		} catch ( e ) {
			return;
		}

		const hasMedia = rules.some( ( rule ) => rule.type === MEDIA_RULE );
		const fontFaces = rules.filter(
			( rule ) => rule.type === FONT_FACE_RULE
		);
		if ( ! hasMedia || ! fontFaces.length ) {
			return;
		}

		const fontFacesStyle = node.ownerDocument.createElement( 'style' );
		fontFacesStyle.textContent = fontFaces
			.map( ( rule ) => rule.cssText )
			.join( '\n' );
		node.before( fontFacesStyle );

		for ( let index = rules.length - 1; index >= 0; index-- ) {
			if ( rules[ index ].type === FONT_FACE_RULE ) {
				node.sheet.deleteRule( index );
			}
		}
	};

	if ( node.sheet ) {
		move();
	} else {
		node.addEventListener( 'load', move, { once: true } );
	}
}

/**
 * Clones stylesheets targetting the editor canvas to the given document. A
 * stylesheet is considered targetting the editor a canvas if it contains the
 * `editor-styles-wrapper`, `wp-block`, or `wp-block-*` class selectors.
 *
 * Ideally, this hook should be removed in the future and styles should be added
 * explicitly as editor styles.
 *
 * @param {Document} doc The document to append cloned stylesheets to.
 */
function styleSheetsCompat( doc ) {
	// Search the document for stylesheets targetting the editor canvas.
	const usedNodes = new Map();
	Array.from( document.styleSheets ).forEach( ( styleSheet ) => {
		try {
			// May fail for external styles.
			// eslint-disable-next-line no-unused-expressions
			styleSheet.cssRules;
		} catch ( e ) {
			return;
		}

		const { ownerNode, cssRules } = styleSheet;

		if ( ! cssRules ) {
			return;
		}

		const isMatch = Array.from( cssRules ).find(
			( { selectorText } ) =>
				selectorText &&
				( selectorText.includes( `.${ BODY_CLASS_NAME }` ) ||
					selectorText.includes( `.${ BLOCK_PREFIX }` ) )
		);

		if ( isMatch && ! usedNodes.has( ownerNode ) ) {
			// Avoid duplicating styles.
			if ( ownerNode.id && doc.getElementById( ownerNode.id ) ) {
				return;
			}

			// a stylesheet without an id ( the wp-admin css bundle ) is copied once: this runs twice, and each copy is
			// matched again on every style recalc of the canvas
			if (
				ownerNode.href &&
				Array.from( doc.styleSheets ).some(
					( { href } ) => href === ownerNode.href
				)
			) {
				return;
			}

			// place the classic gutenberg style on top of other styles
			if (
				( ownerNode.id &&
					ownerNode.id.indexOf( CLASSIC_GUTENBERG_STYLE_ID ) !==
						-1 ) ||
				( ownerNode.href &&
					ownerNode.href.indexOf( CLASSIC_GUTENBERG_STYLE_ID ) !==
						-1 )
			) {
				doc.head.prepend( ownerNode.cloneNode( true ) );
			} else {
				const clone = ownerNode.cloneNode( true );
				doc.head.appendChild( clone );
				moveFontFacesToOwnStyle( clone );
			}

			usedNodes.set( ownerNode, true );
		}
	} );
}

function copyGutenbergFonts( ownerDocument ) {
	const fontStyleNode = document.querySelector( '.wp-fonts-local' );
	if ( ! fontStyleNode || ownerDocument.querySelector( '.wp-fonts-local' ) ) {
		return;
	}
	const fontStyleNodeClone = fontStyleNode.cloneNode( true );
	ownerDocument.head.append( fontStyleNodeClone );
}

const handleSelectAll = ( contentEditable, event ) => {
	event.preventDefault();
	event.stopPropagation();
	event.stopImmediatePropagation();

	if ( contentEditable ) {
		contentEditable.ownerDocument.execCommand( 'selectAll', false, null );
	}

	return false;
};

/**
 * The events copied from the canvas document to the `<iframe>`. kubio: pointerdown, mousedown, click and mousemove
 * since WP 7.2 ( Gutenberg #85263 ), so the parent popovers and menus see a canvas press as an outside press.
 *
 * Only these four stop their React portal bubble at the `<iframe>` ( `react` ): keydown and dragover keep reaching the
 * parent tree both ways, as before, since the fork's BlockTools handles keydown from the portal and skips the copies.
 */
const BRIDGED_EVENTS = [
	{ native: 'keydown' },
	{ native: 'keypress' },
	{ native: 'dragover' },
	{ native: 'mousemove', react: 'onMouseMove' },
	{ native: 'pointerdown', react: 'onPointerDown' },
	{ native: 'mousedown', react: 'onMouseDown' },
	{ native: 'click', react: 'onClick' },
];

/**
 * Bubbles the BRIDGED_EVENTS to the parent document ( dispatched on the `<iframe>`, flagged `iframeEvent` ), so the
 * keyboard shortcuts, drag and drop and the outside press of parent popovers work.
 *
 * Ideally, we should remove event bubbling in the future. Keyboard shortcuts
 * should be context dependent, e.g. actions on blocks like Cmd+A should not
 * work globally outside the block editor.
 *
 * @param {Document} doc Document to attach listeners to.
 */
function bubbleEvents( doc ) {
	const { defaultView } = doc;
	const { frameElement } = defaultView;

	function bubbleEvent( event ) {
		const { keyCode, ctrlKey, metaKey } = event;
		// handle
		if ( ( keyCode === 65 || keyCode === 95 ) && ( ctrlKey || metaKey ) ) {
			const contentEditable = event.target.hasAttribute(
				'contenteditable'
			)
				? event.target
				: event.target.closest( '[contenteditable]' );
			if ( contentEditable ) {
				return handleSelectAll( contentEditable, event );
			}
		}

		const newEvent = cloneEvent( event, frameElement );
		newEvent.iframeEvent = true;
		const cancelled = ! frameElement.dispatchEvent( newEvent );

		if ( cancelled ) {
			event.preventDefault();
		}
	}

	for ( const { native } of BRIDGED_EVENTS ) {
		doc.addEventListener( native, bubbleEvent );
	}
}

/**
 * Stops the React events that bubbled out of the canvas portal at the `<iframe>`, for the bridged events: the copy
 * dispatched on the `<iframe>` is what the parent tree handles, so its handlers would otherwise run twice
 * ( Gutenberg #85263, as the fork's getPortalBoundaryEventProps ).
 *
 * @param {Object} props The iframe props, which may have handlers of their own.
 * @return {Object} The bridged React event props.
 */
function getPortalBoundaryEventProps( props ) {
	const boundaryProps = {};

	for ( const { react: propName } of BRIDGED_EVENTS ) {
		if ( ! propName ) {
			continue;
		}

		boundaryProps[ propName ] = ( event ) => {
			if (
				event.currentTarget.ownerDocument !== event.target.ownerDocument
			) {
				const { stopPropagation } = event.nativeEvent;
				event.nativeEvent.stopPropagation = () => {};
				event.stopPropagation();
				event.nativeEvent.stopPropagation = stopPropagation;
				return;
			}

			props[ propName ]?.( event );
		};
	}

	return boundaryProps;
}

/**
 * Scripts parsed from an html string never execute, so they are re-created and
 * appended one by one, in order ( the next one waits for the previous src to load ).
 *
 * @param {Document}            doc     Document to load the scripts in.
 * @param {HTMLScriptElement[]} scripts Parsed script nodes.
 */
async function loadScripts( doc, scripts ) {
	for ( const node of scripts ) {
		const script = doc.createElement( 'script' );
		Array.from( node.attributes ).forEach( ( { name, value } ) =>
			script.setAttribute( name, value )
		);
		script.textContent = node.textContent;

		if ( ! node.src ) {
			doc.head.appendChild( script );
			continue;
		}

		script.async = false;
		await new Promise( ( resolve ) => {
			script.addEventListener( 'load', resolve );
			script.addEventListener( 'error', resolve );
			doc.head.appendChild( script );
		} );
	}
}

/**
 * Prepends the editor assets and default styles to the document head.
 *
 * The existing head nodes are kept as they are ( re-creating them would detach the
 * nodes that scripts hold references to ).
 *
 * @param {Document} doc  Document to set the head for.
 * @param {string}   head HTML to prepend to the head.
 */
function setHead( doc, head ) {
	const template = doc.createElement( 'template' );
	template.innerHTML =
		// Body margin must be overridable by themes.
		`<style>/* head style start */</style>` +
		head +
		`<style>/* head style end */</style>` +
		'<style>*{scroll-behavior:  auto !important; } html#kubio {height:auto!important; margin-top:initial !important}</style>' +
		'<style>html#kubio,html#kubio body{margin:0;}</style>';

	const scripts = Array.from( template.content.querySelectorAll( 'script' ) );
	scripts.forEach( ( script ) => script.remove() );

	doc.head.prepend( doc.importNode( template.content, true ) );

	loadScripts( doc, scripts );
}

/**
 *
 * @param {Document} document
 */
const resetCSSVarsOnKubioTemplated = ( document ) => {
	let style = document.querySelector( '.kubio-block-vars-reset' );
	if ( ! style ) {
		style = document.createElement( 'style' );
		style.classList.add( 'kubio-block-vars-reset' );
		style.textContent = `


		body,
		body *,
		.editor-styles-wrapper .block-editor-block-list__layout.is-root-container > *
		{
			--wp--style--block-gap:0px;
			--global-content-width: unset;
		}`;
		document.head.appendChild( style );
	}
};

const removeKubioCSSVarsReset = ( document ) => {
	const style = document.querySelector( '.kubio-block-vars-reset' );
	if ( style ) {
		style?.remove?.();
	}
};

const addEventPreventDefault = ( node ) => {
	// avoid preventing form submission in table block.
	if ( node.nodeName === 'BUTTON' ) {
		const formClassesToPreventSubmit = [
			//forminator
			'forminator-ui',
			//contact form 7
			'wpcf7-form ',
			//wpforms
			'wpforms-form',
			//mailchimp
			'mc4wp-form',
		];
		const form = node.closest( 'form' );
		const preventFormSubmit = formClassesToPreventSubmit.some(
			( formClass ) => form?.classList?.contains( formClass )
		);
		if ( form && ! form.getAttribute( 'action' ) && ! preventFormSubmit ) {
			return;
		}
	}

	node.addEventListener( 'click', ( event ) => {
		event.preventDefault();
	} );
};

function IframeComponent(
	{
		contentRef,
		children,
		head,
		headHTML,
		contentHolderSelector,
		assetsHolderSelector,
		src,
		onLoad = noop,
		execStylesheetCompat = true,
		...props
	},
	ref
) {
	const [ iframeDocument, setIframeDocument ] = useState();
	const [ contentContainer, setContentContainer ] = useState();
	const bodyClasses = useCurrentPageBodyClasses();
	const setEditorOwnerDocument = useSetGlobalSessionProp( 'ownerDocument' );
	const setBlockEditorRootClasses = useSetGlobalSessionProp(
		'blockEditorRootClasses',
		''
	);

	const innerRef = useRef();

	const isReady = useGetGlobalSessionProp( 'ready', false );

	const { currentTemplateSource, kubioThemesBaseURL } = useSelect(
		( select ) => {
			const { getCurrentKubioTemplateSource, getSettings } =
				select( STORE_KEY );

			return {
				currentTemplateSource: getCurrentKubioTemplateSource(),
				kubioThemesBaseURL: getSettings().kubioThemesBaseURL,
			};
		},
		[]
	);

	useEffect( () => {
		if ( ! isReady && src ) {
			setIframeDocument( null );
			setContentContainer( null );
			setEditorOwnerDocument( window.document );
			removeStyleManager( iframeDocument );
		}
	}, [ src, isReady, setEditorOwnerDocument, iframeDocument ] );

	useEffect( () => {
		if ( ! isReady || ! iframeDocument ) {
			return;
		}

		const editorStylesDisabled = isReady && src && iframeDocument;

		if ( [ 'kubio-custom', 'kubio' ].includes( currentTemplateSource ) ) {
			resetCSSVarsOnKubioTemplated( iframeDocument );
		} else {
			removeKubioCSSVarsReset( iframeDocument );
		}

		const stylesToRemove = [
			'wp-reset-editor-styles-css',
			'wp-editor-classic-layout-styles-css',
			'common-css',
			'forms-css',
		];

		iframeDocument
			.querySelectorAll(
				stylesToRemove.map(
					( styleToRemove ) => `link#${ styleToRemove }`
				)
			)
			.forEach( ( style ) => {
				if ( style.sheet ) {
					style.sheet.disabled = editorStylesDisabled;
				}
			} );
	}, [
		isReady,
		src,
		currentTemplateSource,
		iframeDocument,
		kubioThemesBaseURL,
	] );

	useEffect( () => {
		if ( iframeDocument && bodyClasses.length ) {
			const classes = Array.from( iframeDocument.body.classList );
			iframeDocument.body.setAttribute(
				'class',
				uniq( classes.concat( bodyClasses ) ).join( ' ' )
			);
		}
	}, [ iframeDocument, bodyClasses ] );

	const [ , setOwnerDocument ] = useGlobalSessionProp(
		'blocksOwnerDocument',
		null,
		[]
	);

	const [ , setCurrentPageHasBlockContent ] = useGlobalSessionProp(
		'currentPageHasBlocksContent',
		null,
		[]
	);

	const setRef = useCallback( ( node ) => {
		if ( ! node ) {
			return;
		}

		node.contentDocument.body.parentElement.className = 'kubio-iframe';

		function setDocumentIfReady() {
			const { contentDocument } = node;
			const { readyState, body } = contentDocument;

			if ( readyState !== 'complete' ) {
				return false;
			}

			if ( typeof contentRef === 'function' ) {
				contentRef( body );
			} else if ( contentRef ) {
				contentRef.current = body;
			}
			const preventDefaultSelectors = [
				'a',
				'[type="submit"]',
				'form button',
			];

			const mutationObserver =
				new contentDocument.defaultView.MutationObserver( function (
					mutations
				) {
					each( mutations, function ( mutation ) {
						mutation.target
							.querySelectorAll(
								preventDefaultSelectors.join( ',' )
							)
							.forEach( addEventPreventDefault );
					} );
				} );

			mutationObserver.observe( contentDocument, {
				childList: true,
				subtree: true,
			} );

			contentDocument
				.querySelectorAll( preventDefaultSelectors.join( ',' ) )
				.forEach( addEventPreventDefault );

			if ( execStylesheetCompat ) {
				styleSheetsCompat( contentDocument );
			}

			copyGutenbergFonts( contentDocument );
			// the canvas styles are scoped under html.kubio-iframe ( editor-style/_canvas.scss ). A classic theme canvas
			// loads the real page ( src ), a new document without the class set on the first blank one in setRef
			contentDocument.documentElement.classList.add( 'kubio-iframe' );
			contentDocument.defaultView.isKubioBlockEditor = true;
			contentDocument.defaultView.isInsideIframe = true;
			contentDocument.defaultView.requestIdleCallback =
				contentDocument.defaultView.requestIdleCallback ||
				function ( cb ) {
					const start = Date.now();
					// eslint-disable-next-line @wordpress/react-no-unsafe-timeout
					return setTimeout( function () {
						cb( {
							didTimeout: false,
							timeRemaining() {
								return Math.max(
									0,
									50 - ( Date.now() - start )
								);
							},
						} );
					}, 1 );
				};

			contentDocument.defaultView.cancelIdleCallback =
				contentDocument.defaultView.cancelIdleCallback ||
				function ( id ) {
					clearTimeout( id );
				};

			setHead( contentDocument, headHTML );
			bubbleEvents( contentDocument );
			setIframeDocument( contentDocument );
			setEditorOwnerDocument( contentDocument );

			if ( execStylesheetCompat ) {
				styleSheetsCompat( contentDocument );
			}

			let container =
				contentHolderSelector &&
				contentDocument.querySelector( contentHolderSelector );

			let blockEditorRootClasses = '';
			if ( contentHolderSelector && container ) {
				const containerParent = container.parentElement;
				// use the container parent if it has only the container inside
				if ( containerParent.children.length === 1 ) {
					container.remove();
					container = containerParent;
				}

				blockEditorRootClasses = container.getAttribute( 'class' );

				container.setAttribute(
					'class',
					'kubio-hybrid-template-content-edit'
				);
			}

			setBlockEditorRootClasses( blockEditorRootClasses );

			let contentHolder = contentDocument.body;
			if ( container ) {
				contentHolder = container;
				setCurrentPageHasBlockContent( true );
			} else if ( src || contentHolderSelector ) {
				contentHolder.classList.add( 'kubio-hybrid-no-block-content' );
				setCurrentPageHasBlockContent( false );
			}

			contentHolder.classList.add( BODY_CLASS_NAME );
			contentHolder.classList.add( 'wp-embed-responsive' );

			onLoad( node, contentDocument /* , oldContainer */ );

			setContentContainer( contentHolder );
			setOwnerDocument( contentDocument );

			return true;
		}

		if ( src ) {
			node.addEventListener( 'load', () => {
				setDocumentIfReady();
			} );

			return;
		}

		if ( setDocumentIfReady() ) {
			return;
		}

		// Document is not immediately loaded in Firefox.
		node.addEventListener( 'load', () => {
			setDocumentIfReady();
		} );
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [] );

	const contextDoc = useMemo(
		() => ( {
			ownerDocument: iframeDocument || window.document,
		} ),
		[ iframeDocument ]
	);

	return (
		<OwnerDocumentContext.Provider value={ contextDoc }>
			<iframe
				{ ...props }
				{ ...getPortalBoundaryEventProps( props ) }
				ref={ useMergeRefs( [ ref, setRef, innerRef ] ) }
				tabIndex="0"
				title={ __( 'Editor canvas', 'kubio' ) }
				className="kubio-iframe"
				name="editor-canvas"
				src={ src }
			>
				{ contentContainer &&
					createPortal( children, contentContainer ) }
			</iframe>
		</OwnerDocumentContext.Provider>
	);
}

const Iframe = forwardRef( IframeComponent );

export { Iframe };
