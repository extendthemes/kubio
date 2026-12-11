import { getNamesOfBlocks, useSwapSectionOf } from '@kubio/block-library';
import { useTemplatePartLock } from '@kubio/core';
import { useSelect } from '@wordpress/data';
import {
	useCallback,
	useEffect,
	useLayoutEffect,
	useMemo,
	useReducer,
	useRef,
	useState,
} from '@wordpress/element';
import { addAction, removeAction } from '@wordpress/hooks';
import { __, sprintf } from '@wordpress/i18n';
import { Icon, rotateLeft } from '@wordpress/icons';
import classnames from 'classnames';
import { ActualPreview } from '../../navigation-sidebar/navigation-structure/sections-list/list-item/handled-preview';
import {
	getSectionSwitcher,
	SECTION_HOVER_ACTION,
	SECTION_LEAVE_ACTION,
	SECTION_SWITCHER_CHANGE_ACTION,
} from './hover-reporter';

const { HERO, SECTION, NAVIGATION } = getNamesOfBlocks();
// a header's navigation too: its handles take the header designs' navigations ( hover-reporter.js )
const SECTION_NAMES = [ HERO, SECTION, NAVIGATION ];
// the template part blocks a section can be in, by the lock area of the part
const TEMPLATE_PART_AREAS = Object.freeze( {
	'kubio/header': 'header',
	'kubio/footer': 'footer',
} );

// leaving the section for the handles ( across the gutter ) keeps them a moment
const HIDE_DELAY = 400;
// the handles need this much of the section in view
const MIN_VISIBLE_HEIGHT = 10;
// the handles fade out on a section before they fade in on the next one ( style.scss: the same duration )
const FADE_DURATION = 150;
// the preview card: its distance from the handle and from the window edges
// ( style.scss: the card's bridge over that gap is as wide )
const PREVIEW_OFFSET = 8;
// leaving a handle for its card ( across the gap ) keeps the card a moment
const PREVIEW_HIDE_DELAY = 150;
// the revert tab's card shows after the pointer stays this long on the tab ( passing over it keeps the shown card )
const RESET_PREVIEW_DELAY = 200;
// half of a handle's height ( style.scss ): a pinned handle stays inside the section
const HANDLE_HALF_HEIGHT = 22;
// how far the revert tab reaches past its handle, on the section side ( style.scss: the handle 26px wide centered on the
// section edge, the tab 22px wide 10px in from it )
const RESET_TAB_REACH = 19;
const WINDOW_MARGIN = 8;

const clamp = ( value, min, max ) => Math.max( min, Math.min( value, max ) );
const NO_SWITCHER = Object.freeze( { isEligible: false } );

const CHEVRON_LEFT = (
	<svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true">
		<path
			d="M14.6 6.6 9.2 12l5.4 5.4"
			fill="none"
			stroke="currentColor"
			strokeWidth="2"
			strokeLinecap="round"
			strokeLinejoin="round"
		/>
	</svg>
);
const CHEVRON_RIGHT = (
	<svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true">
		<path
			d="M9.4 6.6 14.8 12l-5.4 5.4"
			fill="none"
			stroke="currentColor"
			strokeWidth="2"
			strokeLinecap="round"
			strokeLinejoin="round"
		/>
	</svg>
);

// the canvas iframe the content ref is in ( it changes when a classic theme canvas loads the real page )
const getFrame = ( contentRef ) =>
	contentRef.current?.ownerDocument?.defaultView?.frameElement || null;

/**
 * The section under the pointer in the canvas, as the sections report it ( hover-reporter.js, in their extras ), kept
 * a moment after the pointer leaves it, so it can reach the handles in the gutter.
 *
 * @param {Object} contentRef The canvas content ref
 * @return {Array} [ clientId, keep, leave, clear ]
 */
const useHoveredSection = ( contentRef ) => {
	const [ hovered, setHovered ] = useState( null );
	const timer = useRef();

	const keep = useCallback( () => clearTimeout( timer.current ), [] );
	const leave = useCallback( () => {
		clearTimeout( timer.current );
		timer.current = setTimeout( () => setHovered( null ), HIDE_DELAY );
	}, [] );
	const clear = useCallback( () => {
		clearTimeout( timer.current );
		setHovered( null );
	}, [] );

	useEffect( () => {
		const namespace = 'kubio/canvas-section-switcher';
		addAction( SECTION_HOVER_ACTION, namespace, ( clientId ) => {
			clearTimeout( timer.current );
			setHovered( clientId );
		} );
		addAction( SECTION_LEAVE_ACTION, namespace, leave );

		// the editor draws over the canvas ( the in-between inserter, block popovers ): the pointer on them leaves the
		// section in the canvas, but it is still over the page, so the section stays hovered
		const ownerDocument =
			contentRef.current?.ownerDocument?.defaultView?.frameElement
				?.ownerDocument;
		const onMove = ( event ) => {
			const rect = getFrame( contentRef )?.getBoundingClientRect();
			if (
				rect &&
				event.clientX >= rect.left &&
				event.clientX <= rect.right &&
				event.clientY >= rect.top &&
				event.clientY <= rect.bottom
			) {
				clearTimeout( timer.current );
			}
		};
		( ownerDocument || window.document ).addEventListener(
			'mousemove',
			onMove
		);

		return () => {
			removeAction( SECTION_HOVER_ACTION, namespace );
			removeAction( SECTION_LEAVE_ACTION, namespace );
			( ownerDocument || window.document ).removeEventListener(
				'mousemove',
				onMove
			);
			clearTimeout( timer.current );
		};
	}, [ contentRef, leave ] );

	return [ hovered, keep, leave, clear ];
};

const useSelectedSection = () =>
	useSelect( ( select ) => {
		const { getSelectedBlockClientId, getBlockName, getBlockParents } =
			select( 'core/block-editor' );
		const clientId = getSelectedBlockClientId();
		if ( ! clientId ) {
			return null;
		}
		if ( SECTION_NAMES.includes( getBlockName( clientId ) ) ) {
			return clientId;
		}

		return (
			getBlockParents( clientId, true ).find( ( parentId ) =>
				SECTION_NAMES.includes( getBlockName( parentId ) )
			) || null
		);
	}, [] );

const displayIndex = ( position, total, direction ) => {
	if ( position === -1 ) {
		return direction > 0 ? 1 : total;
	}
	return ( ( position + direction + total ) % total ) + 1;
};

// 01 / 39: zero padded to the total's digits, two at least
const padIndex = ( value, total ) =>
	String( value ).padStart( Math.max( 2, String( total ).length ), '0' );

let originalPreviewId = 0;
// the original blocks as the page structure previews draw them: copies with their own client ids ( the revert keeps
// the section's, which the canvas uses ), the Kubio local id kept for their local styles
const copyForPreview = ( block ) => ( {
	...block,
	clientId: `kubio-original-preview-${ ++originalPreviewId }`,
	attributes: {
		...block.attributes,
		kubio: {
			...block.attributes?.kubio,
			id: block.attributes?.kubio?.id || block.clientId,
		},
	},
	innerBlocks: ( block.innerBlocks || [] ).map( copyForPreview ),
} );

// the revert tab's card: the original design drawn from its blocks ( it may be none of the designs, so no screenshot )
const OriginalPreview = ( { blocks } ) => {
	const copies = useMemo( () => blocks.map( copyForPreview ), [ blocks ] );
	return <ActualPreview blocks={ copies } />;
};

const Handles = ( {
	clientId,
	contentRef,
	isLeaving,
	onEnter,
	onLeave,
	onSwapped,
} ) => {
	const { parentName, isNavigation } = useSelect(
		( select ) => {
			const { getBlockRootClientId, getBlockName } =
				select( 'core/block-editor' );
			const parentId = getBlockRootClientId( clientId );
			return {
				parentName: parentId ? getBlockName( parentId ) : null,
				isNavigation: getBlockName( clientId ) === NAVIGATION,
			};
		},
		[ clientId ]
	);
	const previousLabel = isNavigation
		? __( 'Previous navigation', 'kubio' )
		: __( 'Previous section', 'kubio' );
	const nextLabel = isNavigation
		? __( 'Next navigation', 'kubio' )
		: __( 'Next section', 'kubio' );
	// a header / footer section: not while its template part is locked ( it asks for the editing mode first )
	const partArea = TEMPLATE_PART_AREAS[ parentName ] || null;
	const { isUnlocked } = useTemplatePartLock( partArea || 'header' );
	const isLockedPart = !! partArea && ! isUnlocked;
	// the section's own swap ( hover-reporter.js, run in the section ), updated when it changes
	const [ , refresh ] = useReducer( ( count ) => count + 1, 0 );
	useEffect( () => {
		const namespace = `kubio/canvas-section-switcher/${ clientId }`;
		addAction( SECTION_SWITCHER_CHANGE_ACTION, namespace, ( id ) => {
			if ( id === clientId ) {
				refresh();
			}
		} );
		return () => removeAction( SECTION_SWITCHER_CHANGE_ACTION, namespace );
	}, [ clientId ] );
	// reset / hasResetPoint: back to the design the section had before Back / Next ( section-prev-next-canvas-buttons.js )
	const {
		swap,
		reset,
		hasResetPoint,
		originalBlocks,
		hasNext,
		hasPrevious,
		nextSection,
		prevSection,
		position,
		total,
		isEligible,
	} = getSectionSwitcher( clientId ) || NO_SWITCHER;
	const enabled = isEligible && ( hasNext || hasPrevious ) && ! isLockedPart;
	// See all: the Kubio Library replacing this section ( a hero in a header: the whole header ), as the section's swap
	const { isSwappable, onSwap: openLibrary } = useSwapSectionOf( clientId );

	const containerRef = useRef();
	// the handles' height while pinned under the pointer ( after a click ), null: the middle of the section
	const pinnedMiddle = useRef( null );
	const pin = () => {
		const value = parseFloat(
			containerRef.current?.style.getPropertyValue(
				'--kubio-section-switcher-middle'
			)
		);
		pinnedMiddle.current = Number.isNaN( value ) ? null : value;
	};
	// unpinned once the pointer leaves the handles ( moving between a handle and its revert tab keeps them )
	const unpin = ( event ) => {
		const target = event?.relatedTarget;
		// not always a node ( the window, another frame's )
		const isInside =
			typeof target?.nodeType === 'number' &&
			containerRef.current?.contains( target );
		if ( ! isInside ) {
			pinnedMiddle.current = null;
		}
	};
	const [ preview, setPreviewState ] = useState( null );
	// the card stays while the pointer is on it: leaving the handle hides it after a moment, the card keeps it
	const previewHideTimer = useRef();
	const setPreview = useCallback( ( value ) => {
		clearTimeout( previewHideTimer.current );
		setPreviewState( value );
	}, [] );
	const hidePreviewSoon = () => {
		clearTimeout( previewHideTimer.current );
		previewHideTimer.current = setTimeout(
			() => setPreviewState( null ),
			PREVIEW_HIDE_DELAY
		);
	};
	const keepPreview = () => clearTimeout( previewHideTimer.current );
	// a blur hides the card, unless the focus went into it ( See all ) or the pointer is still on a handle / the card:
	// a switch selects the new section, which takes the focus from the handle
	const isPointerOver = useRef( false );
	const hideOnBlur = ( event ) => {
		if (
			! isPointerOver.current &&
			! previewRef.current?.contains( event.relatedTarget )
		) {
			setPreview( null );
		}
	};
	// the revert tab's card shows after a moment on the tab
	const resetPreviewTimer = useRef();
	useEffect(
		() => () => {
			clearTimeout( previewHideTimer.current );
			clearTimeout( resetPreviewTimer.current );
		},
		[]
	);
	const [ isVisible, setIsVisible ] = useState( false );

	// follow the section while it moves ( scroll, resize, content ): the visible part of it, in the page
	useLayoutEffect( () => {
		const container = containerRef.current;
		if ( ! enabled || ! container ) {
			setIsVisible( false );
			return;
		}

		let frameId;
		const update = () => {
			frameId = window.requestAnimationFrame( update );
			const frame = getFrame( contentRef );
			const element = frame?.contentDocument?.querySelector(
				`[data-block="${ clientId }"]`
			);
			if ( ! frame || ! element ) {
				container.style.visibility = 'hidden';
				return;
			}

			const frameRect = frame.getBoundingClientRect();
			const scale = frameRect.width / frame.offsetWidth || 1;
			const rect = element.getBoundingClientRect();
			const top = Math.max(
				frameRect.top,
				frameRect.top + rect.top * scale
			);
			const bottom = Math.min(
				frameRect.bottom,
				frameRect.top + rect.bottom * scale
			);
			if ( bottom - top < MIN_VISIBLE_HEIGHT ) {
				container.style.visibility = 'hidden';
				return;
			}

			container.style.visibility = '';
			container.style.setProperty(
				'--kubio-section-switcher-left',
				`${ frameRect.left + rect.left * scale }px`
			);
			container.style.setProperty(
				'--kubio-section-switcher-right',
				`${ frameRect.left + rect.right * scale }px`
			);
			// after a click the handles stay where they were ( under the pointer ), inside the section
			const middle =
				pinnedMiddle.current === null
					? ( top + bottom ) / 2
					: clamp(
							pinnedMiddle.current,
							top + HANDLE_HALF_HEIGHT,
							bottom - HANDLE_HALF_HEIGHT
					  );
			container.style.setProperty(
				'--kubio-section-switcher-middle',
				`${ middle }px`
			);
		};
		update();
		// shown on the next frame, so it fades in from where it is
		const showId = window.requestAnimationFrame( () =>
			setIsVisible( true )
		);

		return () => {
			window.cancelAnimationFrame( frameId );
			window.cancelAnimationFrame( showId );
		};
	}, [ enabled, clientId, contentRef ] );

	// isReset: the revert tab's card, the original design
	const showPreview = ( direction, event, isReset = false ) => {
		const section = direction > 0 ? nextSection : prevSection;
		if ( isReset ? ! originalBlocks?.length : ! section ) {
			return;
		}
		// placed from the handle, past the revert tab's place even before it shows, so the card never jumps when it
		// appears ( after the first switch ) or between the handle and the tab
		const handle = containerRef.current?.querySelector(
			`.kubio-section-switcher__handle.${
				direction > 0 ? 'is-next' : 'is-previous'
			}`
		);
		const rect = ( handle || event.currentTarget ).getBoundingClientRect();
		// the design itself is read when drawn: after a switch the card shows the new previous / next one
		setPreview( {
			direction,
			isReset,
			top: rect.top + rect.height / 2,
			left:
				direction > 0
					? rect.left - RESET_TAB_REACH
					: rect.right + RESET_TAB_REACH,
		} );
	};

	// the card next to its handle, inside the window ( it can be taller than the room above / below the handle )
	const previewRef = useRef();
	const placePreview = useCallback( () => {
		const card = previewRef.current;
		if ( ! card || ! preview ) {
			return;
		}
		const view = card.ownerDocument.defaultView;
		const width = card.offsetWidth;
		const height = card.offsetHeight;
		const left =
			preview.direction > 0
				? preview.left - PREVIEW_OFFSET - width
				: preview.left + PREVIEW_OFFSET;
		const top = preview.top - height / 2;
		card.style.left = `${ clamp(
			left,
			WINDOW_MARGIN,
			view.innerWidth - width - WINDOW_MARGIN
		) }px`;
		card.style.top = `${ clamp(
			top,
			WINDOW_MARGIN,
			view.innerHeight - height - WINDOW_MARGIN
		) }px`;
	}, [ preview ] );
	useLayoutEffect( placePreview, [ placePreview ] );
	// placed again when its height changes ( a picture loading, a drawn preview )
	useLayoutEffect( () => {
		const card = previewRef.current;
		const View = card?.ownerDocument.defaultView;
		if ( ! card || ! View?.ResizeObserver ) {
			return;
		}
		const observer = new View.ResizeObserver( placePreview );
		observer.observe( card );
		return () => observer.disconnect();
	}, [ placePreview ] );

	// the card stays ( the pointer is still on the handle ) and moves on to the design after the new one
	const onSwap = ( direction ) => {
		pin();
		swap( direction > 0 ? 'next' : 'prev' );
		onSwapped();
	};

	const onSeeAll = () => {
		setPreview( null );
		openLibrary();
	};

	const onReset = () => {
		setPreview( null );
		pin();
		reset();
		onSwapped();
	};

	if ( ! enabled ) {
		return null;
	}

	let previewSection = null;
	if ( preview && ! preview.isReset ) {
		previewSection = preview.direction > 0 ? nextSection : prevSection;
	}
	const isResetPreview = !! preview?.isReset && !! originalBlocks?.length;
	// the card's own: the pointer on it keeps it ( and the section's handles )
	const cardEvents = {
		onMouseEnter: () => {
			isPointerOver.current = true;
			keepPreview();
			onEnter();
		},
		onMouseLeave: ( event ) => {
			isPointerOver.current = false;
			unpin( event );
			hidePreviewSoon();
			onLeave();
		},
		onBlur: hideOnBlur,
	};

	return (
		<div
			ref={ containerRef }
			className={ classnames( 'kubio-section-switcher', {
				'is-visible': isVisible && ! isLeaving,
			} ) }
			data-section={ clientId }
		>
			{ [ -1, 1 ].map( ( direction ) => (
				<button
					key={ direction }
					type="button"
					className={ classnames( 'kubio-section-switcher__handle', {
						'is-previous': direction < 0,
						'is-next': direction > 0,
					} ) }
					aria-label={ direction < 0 ? previousLabel : nextLabel }
					onClick={ () => onSwap( direction ) }
					onMouseEnter={ ( event ) => {
						isPointerOver.current = true;
						onEnter();
						showPreview( direction, event );
					} }
					onMouseLeave={ ( event ) => {
						isPointerOver.current = false;
						unpin( event );
						hidePreviewSoon();
						onLeave();
					} }
					onFocus={ ( event ) => showPreview( direction, event ) }
					onBlur={ hideOnBlur }
				>
					{ direction < 0 ? CHEVRON_LEFT : CHEVRON_RIGHT }
				</button>
			) ) }
			{ /* a revert tab on both handles: back and next both move away from the original */ }
			{ hasResetPoint &&
				[ -1, 1 ].map( ( direction ) => (
					// its card says what it puts back ( no tooltip over it )
					<button
						key={ direction }
						type="button"
						className={ classnames(
							'kubio-section-switcher__reset',
							{
								'is-previous': direction < 0,
								'is-next': direction > 0,
							}
						) }
						aria-label={ __(
							'Back to the original design',
							'kubio'
						) }
						onClick={ onReset }
						onMouseEnter={ ( event ) => {
							isPointerOver.current = true;
							onEnter();
							// passing over it ( from a handle to its card's See all ) keeps the card that shows; its own
							// card only after a moment on it
							keepPreview();
							const target = event.currentTarget;
							clearTimeout( resetPreviewTimer.current );
							resetPreviewTimer.current = setTimeout(
								() =>
									showPreview(
										direction,
										{ currentTarget: target },
										true
									),
								RESET_PREVIEW_DELAY
							);
						} }
						onMouseLeave={ ( event ) => {
							isPointerOver.current = false;
							clearTimeout( resetPreviewTimer.current );
							unpin( event );
							hidePreviewSoon();
							onLeave();
						} }
						onFocus={ ( event ) =>
							showPreview( direction, event, true )
						}
						onBlur={ hideOnBlur }
					>
						<Icon icon={ rotateLeft } size={ 16 } />
					</button>
				) ) }
			{ preview && previewSection && (
				<div
					className={ classnames( 'kubio-section-switcher__preview', {
						'is-next': preview.direction > 0,
						// a header design's picture cut to its navigation, as in the Kubio Library's Swap navigation
						'is-navigation': isNavigation,
					} ) }
					ref={ previewRef }
					{ ...cardEvents }
				>
					<div className="kubio-section-switcher__preview-image">
						{ previewSection.screenshot && (
							<img
								src={ previewSection.screenshot }
								// its height is known once loaded: place the card again
								onLoad={ placePreview }
								alt={ previewSection.title || '' }
							/>
						) }
					</div>
					<div className="kubio-section-switcher__preview-caption">
						<span className="kubio-section-switcher__preview-label">
							{ total > 0 && (
								<span className="kubio-section-switcher__preview-index">
									{ sprintf(
										// translators: %1$s: the design number ( zero padded, e.g. 01 ), %2$s: how many designs there are
										__( '%1$s / %2$s', 'kubio' ),
										padIndex(
											displayIndex(
												position,
												total,
												preview.direction
											),
											total
										),
										padIndex( total, total )
									) }
								</span>
							) }
							<b>
								{ preview.direction > 0
									? nextLabel
									: previousLabel }
							</b>
						</span>
						{ isSwappable && (
							<button
								type="button"
								className="kubio-section-switcher__preview-all"
								onClick={ onSeeAll }
							>
								{ __( 'See all', 'kubio' ) }
							</button>
						) }
					</div>
					{ isNavigation && (
						<p className="kubio-section-switcher__preview-note">
							{ __(
								'Only the navigation changes, the rest of the header stays.',
								'kubio'
							) }
						</p>
					) }
				</div>
			) }
			{ /* the revert tab's card: drawn ahead while the tab shows ( hidden ), so a hover only shows it, no flicker */ }
			{ !! originalBlocks?.length && (
				<div
					className={ classnames(
						'kubio-section-switcher__preview',
						'is-reset',
						{
							'is-next': isResetPreview && preview.direction > 0,
							'is-hidden': ! isResetPreview,
						}
					) }
					ref={ isResetPreview ? previewRef : undefined }
					aria-hidden={ ! isResetPreview }
					{ ...( isResetPreview ? cardEvents : {} ) }
				>
					<div className="kubio-section-switcher__preview-image">
						<OriginalPreview blocks={ originalBlocks } />
					</div>
					<div className="kubio-section-switcher__preview-caption">
						<b>{ __( 'Back to the original section', 'kubio' ) }</b>
					</div>
				</div>
			) }
		</div>
	);
};

/**
 * The section design switcher of the canvas: one pair of handles on the page edges, on the hovered section ( or the
 * selected one when none is hovered ). They switch the section to the previous / next design of its kind, as a
 * carousel, and preview the design on hover.
 *
 * @param {Object} props
 * @param {Object} props.contentRef The canvas content ref ( in the canvas iframe )
 */
export const CanvasSectionSwitcher = ( { contentRef } ) => {
	const [ hoveredId, keep, leave, clearHovered ] =
		useHoveredSection( contentRef );
	const selectedId = useSelectedSection();
	const clientId = hoveredId || selectedId;

	// the section the handles are on: when it changes they fade out there first, then fade in on the new one ( a new
	// instance per section, so it starts hidden )
	const [ shownId, setShownId ] = useState( clientId );
	useEffect( () => {
		if ( clientId === shownId ) {
			return;
		}
		if ( ! shownId ) {
			setShownId( clientId );
			return;
		}
		const timer = setTimeout( () => setShownId( clientId ), FADE_DURATION );
		return () => clearTimeout( timer );
	}, [ clientId, shownId ] );

	if ( ! shownId ) {
		return null;
	}

	return (
		<Handles
			key={ shownId }
			clientId={ shownId }
			contentRef={ contentRef }
			isLeaving={ shownId !== clientId }
			onEnter={ keep }
			onLeave={ leave }
			// the swapped section is a new block ( selected ): follow the selection
			onSwapped={ clearHovered }
		/>
	);
};
