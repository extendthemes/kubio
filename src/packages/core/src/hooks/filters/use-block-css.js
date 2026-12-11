import {
	BlockStyleRender,
	createWorkerPromise,
	CUSTOM_CSS_KEY,
	styleManagerInstance,
	types,
} from '@kubio/style-manager';
import {
	compose,
	createHigherOrderComponent,
	usePrevious,
} from '@wordpress/compose';
import { useRegistry } from '@wordpress/data';
import { useEffect, useRef } from '@wordpress/element';
import { doAction } from '@wordpress/hooks';
import { get } from 'lodash';
import { useDataHelperDefaultOptionsContext } from '../../context';
import { getCachedMergedAttributes } from '../../data-wrapper/access';
import { mergeMainAttribute } from '../../utils/merge';
import {
	useBlockDataDetails,
	useBlockDataDetails2,
} from '../use-parent-block-data';
import { useLocalId } from './local-id';
import { useRootElementContext } from './root-element';
import { useIsBlockPreview } from '../use-is-block-preview';

const worker = createWorkerPromise( 'block-style-renderer' );
const hasStyleRequestsInFlight = () => worker?.pendingCount?.() > 0;

const renderBlockStyle = (
	data,
	parentDetails,
	canUseHtml,
	document,
	callback,
	isBlockPreview,
	renderKey = null
) => {
	const inheritParent = ! isBlockPreview;
	const styleManager = styleManagerInstance( document, inheritParent );

	if ( worker && styleManager ) {
		const rendersCache = renderKey ? styleManager.getRendersCache() : null;

		const request = worker( 'EXPORT_CSS', {
			data,
			parentDetails,
			canUseHtml,
		} )
			.then( ( payload ) => {
				const { css, styleRef, localId, fonts } = payload;
				if ( localId && localId !== 'undefined' ) {
					styleManager.updateLocalRules( localId, css.local );
				}
				styleManager.updateSharedRules( styleRef, css.shared );
				doAction( 'kubio.google-fonts.load', fonts );

				// one sheet update for the answers in flight ( a switched section's blocks ), not one per answer
				return new Promise( ( resolve ) =>
					styleManager.scheduleUpdateRules( resolve, {
						waitWhile: hasStyleRequestsInFlight,
					} )
				);
			} )
			.catch( ( error ) => {
				rendersCache?.delete( renderKey );

				if ( error === 'WORKER_FAILED' ) {
					// eslint-disable-next-line no-console
					console.warn(
						'STYLING WORKER FAILED! Use main thread to render style'
					);
					new BlockStyleRender(
						data,
						parentDetails,
						canUseHtml,
						document
					).render();
				} else {
					// eslint-disable-next-line no-console
					console.error( error );
				}
			} );

		if ( rendersCache ) {
			// this render replaces the rules of its local id and of its styleRef: the renders cached for them before
			// ( another hash ) no longer show, so they render again when they come back ( an undo: the old hash was
			// cached from the load, the undo rendered nothing and the canvas kept the undone style )
			const [ styleRef, hash, localId ] = renderKey.split( '|' );
			styleManager._forgetRenders( ( key ) => {
				if ( key === renderKey ) {
					return false;
				}
				const [ keyStyleRef, keyHash, keyLocalId ] = key.split( '|' );
				return (
					keyLocalId === localId ||
					( keyStyleRef === styleRef && keyHash !== hash )
				);
			} );
			rendersCache.set( renderKey, request );
		}
		request.then( () => callback?.() );
	} else {
		new BlockStyleRender(
			data,
			parentDetails,
			canUseHtml,
			document
		).render();
		callback?.();
	}
};

const renderStyle = ( {
	kubioAttribute,
	parentBlockDetails,
	localId,
	block,
	blockType,
	ownerDocument,
	canUseHtml,
	callback,
	isBlockPreview = false,
	renderKey = null,
} ) => {
	const { styleRef, hash = '' } = kubioAttribute || {};

	if ( ! styleRef ) {
		callback?.();
		return;
	}

	// the same style was already rendered ( or is rendering ) in this document, e.g. the block was remounted
	if ( renderKey && worker ) {
		const styleManager = styleManagerInstance(
			ownerDocument,
			! isBlockPreview
		);
		const rendersCache = styleManager?.getRendersCache();

		if ( rendersCache?.has( renderKey ) ) {
			// the block may be remounted after a move, keep its rules in the new block order
			styleManager.scheduleOrderUpdate();
			rendersCache.get( renderKey ).then( () => callback?.() );
			return;
		}
	}

	let mergedAttribute = getCachedMergedAttributes( styleRef, hash );

	if ( ! mergedAttribute ) {
		mergedAttribute = mergeMainAttribute(
			{
				...window.structuredClone( kubioAttribute ),
				id: localId,
			},
			block.name
		);
	} else {
		mergedAttribute = {
			...mergedAttribute,
			id: localId,
		};
	}

	renderBlockStyle(
		{
			blockData: {
				attributes: {
					...block.attributes,
					kubio: mergedAttribute,
				},
				clientId: block.clientId,
			},
			blockType,
		},
		parentBlockDetails,
		canUseHtml,
		ownerDocument,
		callback,
		isBlockPreview,
		renderKey
	);
};

// The blocks' own CSS (Advanced → Additional CSS, `kubio.css`) in the canvas: one <style> kept after Kubio's own sheets,
// each block's rules under its local id, so they win over Kubio's rules as on the site (StyleManager prints them last).
const customCssByDocument = new WeakMap();

const writeCustomCss = ( doc, localId, rules ) => {
	let holder = customCssByDocument.get( doc );
	if ( ! holder ) {
		holder = { rules: new Map(), el: null };
		customCssByDocument.set( doc, holder );
	}
	if ( rules.length ) {
		holder.rules.set( localId, rules.join( '\n' ) );
	} else if ( ! holder.rules.delete( localId ) ) {
		return;
	}
	if ( ! holder.el || ! holder.el.isConnected ) {
		holder.el = doc.createElement( 'style' );
		holder.el.id = 'kubio-blocks-custom-css';
	}
	holder.el.textContent = [ ...holder.rules.values() ].join( '\n' );
	( doc.body || doc.head ).appendChild( holder.el );
};

/** Moves the custom CSS back after a sheet Kubio added since. */
const keepCustomCssLast = ( doc ) => {
	const el = doc && customCssByDocument.get( doc )?.el;
	if ( el?.isConnected && el.nextElementSibling ) {
		el.parentNode.appendChild( el );
	}
};

const useBlockCustomCss = ( { block, blockType } = {}, parentBlockDetails ) => {
	const css = block?.attributes?.kubio?.[ CUSTOM_CSS_KEY ];
	const key =
		css && typeof css === 'object' && Object.keys( css ).length
			? JSON.stringify( css )
			: '';
	const { defaultOptions } = useDataHelperDefaultOptionsContext();
	const canUseHtml = ! defaultOptions?.inheritedAncestor;
	const localId = useLocalId();
	const ownerDocument = useRootElementContext()?.ownerDocument;
	const parentStyleRef = getBlockStyleRef( parentBlockDetails );
	const latest = useRef();
	latest.current = { block, blockType, parentBlockDetails };

	useEffect( () => {
		if ( ! ownerDocument || ! localId ) {
			return;
		}
		if ( ! key ) {
			writeCustomCss( ownerDocument, localId, [] );
			return;
		}
		const {
			block: current,
			blockType: type,
			parentBlockDetails: parent,
		} = latest.current;
		const kubio = {
			...mergeMainAttribute(
				window.structuredClone( current.attributes.kubio ),
				current.name
			),
			id: localId,
		};
		const renderer = new BlockStyleRender(
			{
				blockData: {
					attributes: { ...current.attributes, kubio },
					clientId: current.clientId,
				},
				blockType: type,
			},
			parent,
			canUseHtml,
			ownerDocument
		);
		writeCustomCss( ownerDocument, localId, renderer.customCss( css ) );
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [ key, localId, ownerDocument, parentStyleRef, canUseHtml ] );

	useEffect(
		() => () => {
			if ( ownerDocument && localId ) {
				writeCustomCss( ownerDocument, localId, [] );
			}
		},
		[ ownerDocument, localId ]
	);
};

const mainAttrChanged = ( prevMainAttribute, mainAttribute ) => {
	return (
		prevMainAttribute?.styleRef !== mainAttribute?.styleRef ||
		prevMainAttribute?.hash !== mainAttribute?.hash
	);
};

const isStylingDisabled = ( blockType ) =>
	get(
		blockType,
		`supports.${ types.constants.support.mainAttributeKey }.stylingDisabled`,
		false
	);

const isUsingParentPrefix = ( blockType ) =>
	get(
		blockType,
		`supports.${ types.constants.support.mainAttributeKey }.useParentPrefix`,
		false
	);

const getBlockStyleRef = ( blockData ) =>
	get( blockData, 'block.attributes.kubio.styleRef' );

const useBlockCss = ( { block, blockType } = {}, parentBlockDetails ) => {
	const kubioAttribute = block?.attributes?.kubio;
	const prevParentStyleRef = usePrevious(
		getBlockStyleRef( parentBlockDetails )
	);

	const { defaultOptions } = useDataHelperDefaultOptionsContext();
	const canUseHtml = ! defaultOptions?.inheritedAncestor;
	const registry = useRegistry();

	const localId = useLocalId();

	const rootElement = useRootElementContext();
	const ownerDocument = rootElement?.ownerDocument;

	const prevKubioAttribute = usePrevious(
		ownerDocument ? kubioAttribute || {} : null
	);

	// the block's rules are held while it is in the document and dropped with the last block using them
	// (StyleManager.retainStyleRef / releaseStyleRef)
	const heldStyleRef = kubioAttribute?.styleRef;
	useEffect( () => {
		const manager =
			ownerDocument && heldStyleRef
				? styleManagerInstance( ownerDocument )
				: null;
		if ( ! manager?.retainStyleRef ) {
			return;
		}
		manager.retainStyleRef( heldStyleRef );
		return () => {
			manager.releaseStyleRef( heldStyleRef );
			if ( localId ) {
				manager.removeLocalRules( localId );
			}
			manager.scheduleUpdateRules();
		};
	}, [ ownerDocument, heldStyleRef, localId ] );

	const isBlockPreview = useIsBlockPreview();

	useEffect( () => {
		if ( ! ownerDocument ) {
			return;
		}

		if (
			isStylingDisabled( blockType ) ||
			! kubioAttribute ||
			! kubioAttribute?.styleRef
		) {
			return;
		}

		// skip render style if the kubio attribute was not changed and the parent styleRef remained the same.
		if ( ! mainAttrChanged( prevKubioAttribute, kubioAttribute ) ) {
			const parentBlockStyleRefChanges =
				getBlockStyleRef( parentBlockDetails ) !== prevParentStyleRef;
			const isAffectedByParent =
				isUsingParentPrefix( blockType ) && parentBlockStyleRefChanges;

			if ( ! isAffectedByParent ) {
				return;
			}
		}

		renderStyle( {
			kubioAttribute,
			parentBlockDetails,
			localId,
			block,
			blockType,
			ownerDocument,
			canUseHtml,
			registry,
			callback: () => {
				// the per element additional CSS stays after the block styles ( it wins over them )
				keepCustomCssLast( ownerDocument );
				if ( isBlockPreview ) {
					return;
				}

				doAction( 'kubio.block.style.rendered', block.clientId );
			},
			isBlockPreview,
			// the inputs that change the rendered style, same as the checks above
			renderKey: [
				kubioAttribute.styleRef,
				kubioAttribute.hash,
				localId,
				isUsingParentPrefix( blockType )
					? getBlockStyleRef( parentBlockDetails )
					: '',
				canUseHtml,
			].join( '|' ),
		} );
	}, [
		block,
		blockType,
		canUseHtml,
		isBlockPreview,
		kubioAttribute,
		localId,
		ownerDocument,
		parentBlockDetails,
		prevKubioAttribute,
		prevParentStyleRef,
		registry,
	] );
};

const KubioUseBlockCss = compose( [
	createHigherOrderComponent(
		( WrappedComponent ) => ( ownProps ) => {
			const rootElement = useRootElementContext();

			let rootClientId = ownProps?.rootClientId;

			// block seems to be in block preview - use the parent as the block outside the preview
			if ( rootElement?.closest( '[data-block]' ) ) {
				const parentClientId = rootElement
					?.closest( '[data-block]' )
					?.getAttribute( 'data-block' );

				if ( parentClientId ) {
					rootClientId = parentClientId;
				}
			}

			const parentBlockDetails = useBlockDataDetails( rootClientId );
			const blockDetails = useBlockDataDetails2( ownProps );

			const kubioContext = {
				blockDetails,
				parentBlockDetails,
			};
			return <WrappedComponent { ...ownProps } { ...kubioContext } />;
		},
		'KubioUseBlockCss/prepare'
	),
	createHigherOrderComponent( ( BlockListBlock ) => {
		return ( props ) => {
			const { blockDetails, parentBlockDetails, ...rest } = props;

			useBlockCss( blockDetails, parentBlockDetails );
			useBlockCustomCss( blockDetails, parentBlockDetails );

			return <BlockListBlock { ...rest } />;
		};
	}, 'KubioUseBlockCss' ),
] );

export { KubioUseBlockCss, renderStyle };
