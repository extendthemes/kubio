import { useGetGlobalSessionProp, useSessionProp } from '@kubio/editor-data';
import { useSelect } from '@wordpress/data';
import {
	memo,
	useCallback,
	useEffect,
	useLayoutEffect,
	useMemo,
	useRef,
	useState,
} from '@wordpress/element';

import { STORE_KEY } from '@kubio/constants';
import { transformBlockToTemplate } from '@kubio/utils';
import { BlockPreview } from '@wordpress/block-editor';
import { VisuallyHidden } from '@wordpress/components';
import {
	useMergeRefs,
	useRefEffect,
	useResizeObserver,
} from '@wordpress/compose';
import { __ } from '@wordpress/i18n';
import classNames from 'classnames';
import { get, intersection, noop } from 'lodash';
import isEqual from 'react-fast-compare';

export const PREVIEW_MIN_HEIGHT_SESSION_PROP = 'sectionSidebarPreviewMinHeight';

// a section's preview updates PREVIEW_UPDATE_DELAY after its last change, when the browser is idle
const PREVIEW_UPDATE_DELAY = 300;
const PREVIEW_UPDATE_IDLE_TIMEOUT = 2000;

const extraCSS = {
	css: [
		// global
		'*:not(#extra-unknown-1) { animation-duration: 0s !important; transition-duration: 0s !important; }',
		'#kubio .wp-block-kubio-section__inner { margin-top: 0px; !important;}',
		`html,body{ max-height: 62.5vw !important; overflow: hidden;}`,
		`.block-editor-block-list__block {margin-top:unset; margin-bottom:unset;unset}`,

		// carousel
		`.wp-block-kubio-slider-content { overflow: hidden !important; }`,
		`.wp-block-kubio-slider-content__inner {display: flex !important;}`,

		// slider
		`[data-kubio="kubio/slider"] .wp-block-kubio-slider-content__inner > *:not(:first-child) { display: none;}`,
		`[data-kubio="kubio/slider"] .wp-block-kubio-slider-content__inner > *:first-child { height:100%; }`,
	].join( '' ),
};

const NavigationStyle = {
	css: [
		`.wp-block-kubio-navigation.h-navigation_overlap {position: relative !important;}`,
	],
};

const isSameBlockStructure = ( b1, b2 ) => {
	if ( ( ! b1 && b2 ) || ( b1 && ! b2 ) ) {
		return false;
	}

	const b1Template = transformBlockToTemplate( b1, {
		skipRef: true,
	} );
	const b2Template = transformBlockToTemplate( b2, {
		skipRef: true,
	} );

	return isEqual( b1Template, b2Template );
};

const isEqualBlocks = ( b1, b2 ) => {
	if ( b1.length !== b2.length ) {
		return false;
	}

	for ( let i = 0; i < b1.length; i++ ) {
		if ( ! isSameBlockStructure( b1[ i ], b2[ i ] ) ) {
			return false;
		}
	}

	return true;
};

// the longest a preview holds the queue: one whose blocks never show ( an empty section, an error ) lets the next go
const PREVIEW_RENDER_MAX_WAIT = 1500;

/**
 * The previews render one at a time, in the browser's idle time: each one builds an iframe and renders its section's
 * blocks ( a long task ), and the ones in view at once used to render in the same burst, blocking the editor. The
 * next one starts after the current one shows its blocks; the ones in view first.
 */
const renderQueue = [];
let activeJob = null;
let isRunScheduled = false;

const finishJob = ( job ) => {
	if ( activeJob !== job ) {
		return;
	}
	window.cancelAnimationFrame( job.frameId );
	clearTimeout( job.timeoutId );
	activeJob = null;
	// eslint-disable-next-line no-use-before-define
	runNextJob();
};

const runNextJob = () => {
	if ( activeJob || isRunScheduled || ! renderQueue.length ) {
		return;
	}

	isRunScheduled = true;
	window.requestIdleCallback(
		() => {
			isRunScheduled = false;
			if ( activeJob || ! renderQueue.length ) {
				return;
			}

			const index = Math.max(
				0,
				renderQueue.findIndex( ( job ) => job.isInViewport() )
			);
			const [ job ] = renderQueue.splice( index, 1 );
			activeJob = job;
			job.timeoutId = setTimeout(
				() => finishJob( job ),
				PREVIEW_RENDER_MAX_WAIT
			);

			// nothing to render ( the same blocks ): the next one right away
			if ( ! job.run() ) {
				finishJob( job );
				return;
			}

			// done once the preview's iframe shows blocks, a frame later ( their paint )
			const waitForBlocks = () => {
				if ( job.hasRendered() ) {
					job.frameId = window.requestAnimationFrame( () =>
						finishJob( job )
					);
					return;
				}
				job.frameId = window.requestAnimationFrame( waitForBlocks );
			};
			job.frameId = window.requestAnimationFrame( waitForBlocks );
		},
		{ timeout: PREVIEW_UPDATE_IDLE_TIMEOUT }
	);
};

/**
 * @param {Object}        job
 * @param {() => boolean} job.run          Renders the preview; returns false when there is nothing to render
 * @param {() => boolean} job.hasRendered  Whether the preview shows its blocks
 * @param {() => boolean} job.isInViewport Whether the preview is in view
 * @return {() => void} Cancels the job ( a running one lets the next go )
 */
const queuePreviewRender = ( job ) => {
	renderQueue.push( job );
	runNextJob();

	return () => {
		const index = renderQueue.indexOf( job );
		if ( index !== -1 ) {
			renderQueue.splice( index, 1 );
		}
		finishJob( job );
	};
};

let previewIdCounter = 0;

/**
 * The preview copies of a section's blocks, kept between its updates: a block keeps its preview client id, and a block
 * the store didn't change ( the same object ) keeps its whole copy, so the preview only renders the changed blocks
 * again ( a changed block and its parents get new objects in the store ). A copy carries the Kubio local id of its
 * block ( kubio.id ), so its local styles match the canvas ones.
 *
 * @return {(blocks: Object[]) => Object[]} Returns the preview copies of the blocks
 */
const usePreviewCopies = () => {
	const copiesRef = useRef( new WeakMap() );
	const idsRef = useRef( new Map() );

	return useCallback( ( blocks ) => {
		const copies = copiesRef.current;
		const ids = idsRef.current;

		const copyBlock = ( block ) => {
			if ( copies.has( block ) ) {
				return copies.get( block );
			}

			if ( ! ids.has( block.clientId ) ) {
				ids.set(
					block.clientId,
					`kubio-preview-${ ++previewIdCounter }`
				);
			}

			const copy = {
				...block,
				clientId: ids.get( block.clientId ),
				attributes: {
					...block.attributes,
					kubio: {
						...block.attributes?.kubio,
						id: block.attributes?.kubio?.id || block.clientId,
					},
				},
				innerBlocks: ( block.innerBlocks || [] ).map( copyBlock ),
			};
			copies.set( block, copy );
			return copy;
		};

		return blocks.map( copyBlock );
	}, [] );
};

const EMPTY_ARRAY = Object.freeze( [] );

export const ActualPreview = memo( ( { blocks } ) => {
	const additionalStyles = useMemo( () => {
		let addNavigationStyle = blocks.length === 1;

		if (
			blocks.length === 1 &&
			get( blocks[ 0 ], 'attributes.attrs.isPlaceholder' )
		) {
			addNavigationStyle = false;
		}

		return [ extraCSS, addNavigationStyle ? NavigationStyle : null ].filter(
			Boolean
		);
	}, [ blocks ] );

	return (
		!! blocks.length && (
			<BlockPreview
				blocks={ blocks }
				viewportWidth={ 1440 }
				additionalStyles={ additionalStyles }
			/>
		)
	);
} );

export const HandledPreview = memo(
	( { id: dndId, clientIds, onClick = noop } ) => {
		const {
			isTyping,
			isStructureVisible,
			isSelectionInside,
			selectedClientId,
			isDragging,
			blocks,
		} = useSelect(
			( select ) => {
				const {
					isTyping: isTyping_,
					getSelectedBlockClientId,
					getBlocksByClientId,
					getBlockParents,
					isDraggingBlocks,
					isDragging: isDraggingFromInserter,
				} = select( 'core/block-editor' );

				const currentClientId = getSelectedBlockClientId();
				const parents = currentClientId
					? getBlockParents( currentClientId )
					: [];

				return {
					blocks: getBlocksByClientId( clientIds ) || EMPTY_ARRAY,
					isTyping: isTyping_(),
					isStructureVisible:
						select( STORE_KEY ).getKubioNavigationActiveButton() ===
						'structure',
					isSelectionInside:
						intersection( clientIds, parents ).length > 0 ||
						clientIds.includes( currentClientId ),

					selectedClientId: currentClientId,
					isDragging: isDraggingBlocks() || isDraggingFromInserter(),
				};
			},
			[ clientIds ]
		);

		const [ previewBlocks, setPreviewBlocks ] = useState( EMPTY_ARRAY );
		// read by the queued render: the blocks shown, whether the preview is in view
		const previewBlocksRef = useRef( EMPTY_ARRAY );
		const isInViewportRef = useRef( false );
		const getPreviewCopies = usePreviewCopies();
		const [ isLoadingPreview, setIsLoadingPreview ] = useState( false );

		const isReady = useGetGlobalSessionProp( 'ready', false );

		const [ previewMinHeight, setPreviewMinHeight ] = useSessionProp(
			clientIds.join( '-' ),
			PREVIEW_MIN_HEIGHT_SESSION_PROP,
			0
		);

		const [ canRenderPreview, setCanRenderPreview ] = useState( false );
		const [ isInViewport, setIsInViewport ] = useState( false );

		const refEffect = useRefEffect(
			( node ) => {
				const timer = null;
				const nodeWindow = node?.ownerDocument?.defaultView;
				const observer = new nodeWindow.IntersectionObserver(
					( [ entry ] ) => {
						isInViewportRef.current = entry.isIntersecting;
						if ( entry.isIntersecting ) {
							setCanRenderPreview( true );
							setIsInViewport( true );
						} else {
							setIsInViewport( false );
						}
					},
					{ threshold: 0.1 }
				);
				observer.observe( node );
				return () => {
					observer.disconnect();
					if ( timer ) {
						clearTimeout( timer );
					}
				};
			},
			[ setCanRenderPreview ]
		);

		const elRef = useRef();
		const ref = useMergeRefs( [ elRef, refEffect ] );

		const selectedClientIdRef = useRef( selectedClientId );

		const [ isInternallySelected, setIsInternallySelected ] =
			useState( false );

		useEffect( () => {
			// if we have the same selection as before, do nothing
			if ( selectedClientId === selectedClientIdRef.current ) {
				return;
			}

			selectedClientIdRef.current = selectedClientId;

			// if we need to skip the scrollIntoView ( because we just clicked on the preview )
			if ( isInternallySelected ) {
				setIsInternallySelected( false );
				return;
			}

			if ( isInViewport ) {
				return;
			}

			if ( ! isSelectionInside ) {
				return;
			}

			elRef.current?.scrollIntoView( {
				behavior: 'smooth',
				block: 'center',
			} );
		}, [
			isInViewport,
			isInternallySelected,
			isSelectionInside,
			selectedClientId,
		] );

		useLayoutEffect( () => {
			if (
				! isReady ||
				! blocks.length ||
				! canRenderPreview ||
				isTyping ||
				! isStructureVisible ||
				isDragging
			) {
				return;
			}

			// after the canvas: a while after the section's last change ( a series of edits updates it once ), then in
			// the previews' queue, when the browser is idle ( the idle timeout only as a safety net: a short one ran it
			// in the middle of the canvas render, a second render of the section right after an edit )
			let cancelJob;
			const timer = setTimeout( () => {
				cancelJob = queuePreviewRender( {
					isInViewport: () => isInViewportRef.current,
					hasRendered: () =>
						!! elRef.current
							?.querySelector( 'iframe' )
							?.contentDocument?.querySelector( '[data-block]' ),
					run: () => {
						const currentBlocks = previewBlocksRef.current;
						const nextBlocks = getPreviewCopies( blocks );
						// the same copies ( nothing changed in the store ), or the same structure ( the deep check )
						if (
							( nextBlocks.length === currentBlocks.length &&
								nextBlocks.every(
									( block, index ) =>
										block === currentBlocks[ index ]
								) ) ||
							isEqualBlocks( currentBlocks, blocks )
						) {
							return false;
						}

						// the placeholder only for the first render: an update changes the shown preview in place
						// ( only the changed blocks render again ), without the placeholder flashing over it
						if ( ! currentBlocks.length ) {
							setIsLoadingPreview( true );
						}
						previewBlocksRef.current = nextBlocks;
						setPreviewBlocks( nextBlocks );
						return true;
					},
				} );
			}, PREVIEW_UPDATE_DELAY );

			return () => {
				clearTimeout( timer );
				cancelJob?.();
			};
		}, [
			isReady,
			canRenderPreview,
			isTyping,
			isStructureVisible,
			isDragging,
			previewMinHeight,
			blocks,
			getPreviewCopies,
		] );

		const [ contentResizeListener, { height: contentHeight } ] =
			useResizeObserver();

		useLayoutEffect( () => {
			const to = setTimeout( () => {
				if (
					contentHeight &&
					contentHeight !== previewMinHeight &&
					! isLoadingPreview &&
					isStructureVisible
				) {
					setPreviewMinHeight( contentHeight );
				}
			}, 300 );

			return () => clearTimeout( to );
		}, [
			contentHeight,
			isLoadingPreview,
			isStructureVisible,
			previewMinHeight,
			setPreviewMinHeight,
		] );

		const previewInnerRef = useRef();

		// while the structure is hidden the previews are measured at a wrong size, show the placeholder again
		useLayoutEffect( () => {
			if ( ! isStructureVisible && previewBlocks.length ) {
				setIsLoadingPreview( true );
			}
		}, [ isStructureVisible, previewBlocks ] );

		// keep the placeholder until the iframe gets its height, and that height stays the same for a moment
		useLayoutEffect( () => {
			if (
				! isLoadingPreview ||
				! isStructureVisible ||
				! previewBlocks.length ||
				! contentHeight
			) {
				return;
			}

			const to = setTimeout( () => setIsLoadingPreview( false ), 300 );
			return () => clearTimeout( to );
		}, [
			isLoadingPreview,
			isStructureVisible,
			previewBlocks,
			contentHeight,
		] );

		// eslint-disable-next-line no-restricted-syntax
		const animationDelayRef = useRef( Math.round( Math.random() * 200 ) );

		const onPerviewClick = () => {
			onClick();
			setIsInternallySelected( true );
		};

		return (
			// eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-static-element-interactions
			<div
				className={ classNames( 'kubio-handled-preview', {
					'kubio-handled-preview--loading': isLoadingPreview,
				} ) }
				ref={ ref }
				onClick={ onPerviewClick }
				style={ {
					minHeight: previewMinHeight
						? `${ previewMinHeight }px`
						: undefined,
				} }
				data-dnd-id={ dndId }
			>
				<div
					className="kubio-handled-preview-inner"
					ref={ previewInnerRef }
					data-preview-block-id={ previewBlocks?.clientId }
				>
					{ contentResizeListener }
					<ActualPreview blocks={ previewBlocks } />
				</div>
				{ ( ! previewBlocks.length || isLoadingPreview ) && (
					<div
						className="kubio-handled-preview-placeholder"
						style={ {
							animationDelay: `${ animationDelayRef.current }ms`,
						} }
					>
						<span className="kubio-handled-preview-skeleton__head">
							<span className="kubio-handled-preview-skeleton__dot" />
							<span className="kubio-handled-preview-skeleton__line" />
						</span>
						<span className="kubio-handled-preview-skeleton__body" />
						<VisuallyHidden>
							{ __( 'Generating preview…', 'kubio' ) }
						</VisuallyHidden>
					</div>
				) }
			</div>
		);
	}
);
