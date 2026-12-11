import { ToolbarButton } from '@wordpress/components';
import {
	createContext,
	useContext,
	useLayoutEffect,
	useMemo,
	useRef,
	useState,
} from '@wordpress/element';
import { __ } from '@wordpress/i18n';
import classNames from 'classnames';
import { noop } from 'lodash';
import { KubioPopover } from '../../components';
import { ToolbarLinkedNotice } from '../toolbar-linked-notice';
import { ToolbarAncestorNotice } from '../../notices';
import { animationIcon, styleBrushIcon, paintBucketIcon } from '@kubio/icons';
import { useRootElementContext } from '@kubio/core';
import { useBlockEditContext } from '@wordpress/block-editor';

/**
 * Where a toolbar popover opens:
 * - auto: above the trigger when the popover fits there, else under a small block when it fits there, else under
 *   the trigger
 * - trigger: at the toolbar button that opens it, upward first ( away from the block under the toolbar ), downward
 *   when the room above is short
 * - block: next to the block ( below it, or above when the room below is short ), the toolbar included
 * ( the 'toolbar' mode, beside the block toolbar, was dropped, user 2026-11-17 )
 *
 * @typedef {'auto'|'trigger'|'block'} ToolbarPopoverAnchorMode
 */

const anchorRefContext = createContext( {
	ref: null,
	anchorMode: 'auto',
} );
const useAnchorRefContext = () => useContext( anchorRefContext );

// the block element of a toolbar and where its popovers open ( toolbarFactory's anchorMode )
export const AnchorRefProvider = ( {
	anchorRef,
	anchorMode = 'auto',
	children,
} ) => {
	return (
		<anchorRefContext.Provider value={ { ref: anchorRef, anchorMode } }>
			{ children }
		</anchorRefContext.Provider>
	);
};

// the whole block toolbar ( the parent selector box included ), in the editor page
const getToolbarElement = ( element ) =>
	element?.closest?.( '.block-editor-block-contextual-toolbar' ) ??
	element?.closest?.( '.block-editor-block-toolbar' ) ??
	null;

// the max height of the popover content ( see .kubio-toolbar-popover-content )
const CONTENT_MAX_HEIGHT_RATIO = 0.5;
const CONTENT_VERTICAL_PADDING = 20;

// the popover resize sets a max height on the content using the space where it was first placed, so the
// flip never happens when the content grows. Choose the side with enough space before the popover is placed.
// preferAbove ( the toolbar trigger ): above the button, upward, away from the block under the toolbar ( user,
// 2026-11-16 ), below it only when the room above is short and there is more below
const getPositionForAnchor = ( anchor, preferAbove = false ) => {
	const ownerWindow = anchor?.ownerDocument?.defaultView;
	if ( ! ownerWindow ) {
		return 'bottom center';
	}

	const rect = anchor.getBoundingClientRect();
	let top = rect.top;
	let bottom = rect.bottom;

	// the anchor can be inside the blocks iframe
	const frameRect = ownerWindow.frameElement?.getBoundingClientRect();
	if ( frameRect ) {
		top += frameRect.top;
		bottom += frameRect.top;
	}

	// eslint-disable-next-line no-undef
	const viewportHeight = window.innerHeight;
	const neededHeight =
		viewportHeight * CONTENT_MAX_HEIGHT_RATIO + CONTENT_VERTICAL_PADDING;
	const spaceBelow = viewportHeight - bottom;
	const spaceAbove = top;

	if ( preferAbove ) {
		return spaceAbove < neededHeight && spaceBelow > spaceAbove
			? 'bottom center'
			: 'top center';
	}

	if ( spaceBelow < neededHeight && spaceAbove > spaceBelow ) {
		return 'top center';
	}

	return 'bottom center';
};

// next to the block: below it ( like the rich text controls ) unless the room there is short and there is more
// above. The anchor is the block and its toolbar ( above the block, or below it when there is no room above, e.g. a
// header block ), so the popover does not cover the toolbar either
const MIN_ROOM_BELOW_BLOCK = 240;

// the block rect grown over its toolbar ( the toolbar is in the editor page, the block can be in the canvas iframe )
const withToolbarRect = ( rect, blockAnchor, toolbarElement ) => {
	const toolbarRect = toolbarElement?.getBoundingClientRect();
	if ( ! toolbarRect ) {
		return rect;
	}
	const frameTop =
		blockAnchor.ownerDocument.defaultView.frameElement?.getBoundingClientRect()
			.top ?? 0;
	const top = Math.min( rect.top, toolbarRect.top - frameTop );
	const bottom = Math.max( rect.bottom, toolbarRect.bottom - frameTop );
	// eslint-disable-next-line no-undef
	return new window.DOMRect( rect.left, top, rect.width, bottom - top );
};

const getBlockPosition = ( blockAnchor, toolbarElement ) => {
	const frameTop =
		blockAnchor.ownerDocument.defaultView.frameElement?.getBoundingClientRect()
			.top ?? 0;
	const rect = withToolbarRect(
		blockAnchor.getBoundingClientRect(),
		blockAnchor,
		toolbarElement
	);
	// eslint-disable-next-line no-undef
	const viewportHeight = window.innerHeight;
	const spaceBelow = viewportHeight - ( rect.bottom + frameTop );
	const spaceAbove = rect.top + frameTop;

	return spaceBelow >= MIN_ROOM_BELOW_BLOCK || spaceBelow >= spaceAbove
		? 'bottom center'
		: 'top center';
};

// the size of a popover the last time it was open ( by label: the same popover on another block ), so auto is decided
// before it opens
const popoverSizes = new Map();

// auto: the most frames a popover waits to be still before it is shown ( about 200ms )
const PLACING_MAX_FRAMES = 12;

// the space kept between the popover and the window edges ( KubioPopover max-width is `100vw - 32px` )
const VIEWPORT_PADDING = 16;

// core's `shift` also shifts the popover vertically, over the anchor and the block content ( 0059694 ), so it is off
// and the popover is kept in the window horizontally here: the anchor rect moves sideways just enough for the centered
// popover to fit ( a toolbar at the edge of the window or of a narrow canvas )
const keepInViewportHorizontally = ( rect, anchor, popoverWidth ) => {
	// eslint-disable-next-line no-undef
	const topWindow = window;
	const viewportWidth = topWindow.document.documentElement.clientWidth;
	if ( ! popoverWidth || ! viewportWidth ) {
		return rect;
	}

	// the anchor can be inside the blocks iframe, the popover is in the editor page
	const frameRect =
		anchor?.ownerDocument?.defaultView?.frameElement?.getBoundingClientRect();
	const frameLeft = frameRect?.left ?? 0;

	const center = frameLeft + rect.left + rect.width / 2;
	const left = center - popoverWidth / 2;
	const maxLeft = Math.max(
		VIEWPORT_PADDING,
		viewportWidth - VIEWPORT_PADDING - popoverWidth
	);
	const offset =
		Math.min( Math.max( left, VIEWPORT_PADDING ), maxLeft ) - left;

	if ( ! offset ) {
		return rect;
	}

	return new topWindow.DOMRect(
		rect.left + offset,
		rect.top,
		rect.width,
		rect.height
	);
};

// KubioPopup's default offset, between the anchor and the popover
const TRIGGER_OFFSET = 6;

// auto opens under a small block only ( a heading, a paragraph, a button; user, 2026-11-17 ): at most this tall and
// at most this part of the window height
const SMALL_BLOCK_MAX_HEIGHT = 200;
const SMALL_BLOCK_MAX_WINDOW_RATIO = 0.25;

// under the block ( and its toolbar, when the toolbar is below it ), in the window: the block is small, its bottom is
// visible and the popover fits between it and the window bottom
const fitsUnderBlock = ( block, toolbar, popoverSize ) => {
	// eslint-disable-next-line no-undef
	const viewportHeight = window.innerHeight;
	const blockHeight = block.getBoundingClientRect().height;
	if (
		blockHeight > SMALL_BLOCK_MAX_HEIGHT ||
		blockHeight > viewportHeight * SMALL_BLOCK_MAX_WINDOW_RATIO
	) {
		return false;
	}

	const frameTop =
		block.ownerDocument.defaultView.frameElement?.getBoundingClientRect()
			.top ?? 0;
	const rect = withToolbarRect(
		block.getBoundingClientRect(),
		block,
		toolbar
	);
	const bottom = rect.bottom + frameTop;
	return (
		bottom >= 0 &&
		bottom + TRIGGER_OFFSET + popoverSize.height + VIEWPORT_PADDING <=
			viewportHeight
	);
};

// auto ( user, 2026-11-17 ), for a popover of this size:
// 1. above the trigger, when it fits there
// 2. under the block, when it is small ( ≤ 200px and ≤ 25% of the window ) and the popover fits there
// 3. under the trigger
// Decided when the popover opens; while open it follows its anchor ( scroll ), it does not switch anchors
const getAutoPlacement = ( { trigger, block, toolbar, popoverSize } ) => {
	const triggerRect = trigger.getBoundingClientRect();
	if (
		triggerRect.top - TRIGGER_OFFSET - VIEWPORT_PADDING >=
		popoverSize.height
	) {
		return { mode: 'trigger', position: 'top center' };
	}

	if ( block && fitsUnderBlock( block, toolbar, popoverSize ) ) {
		return { mode: 'block', position: 'bottom center' };
	}

	return { mode: 'trigger', position: 'bottom center' };
};

// a core menu item's height and the menu's padding, to estimate a toolbar menu before its first open
const MENU_ITEM_HEIGHT = 40;
const MENU_PADDING = 16;
const MENU_DEFAULT_WIDTH = 200;

/**
 * The auto placement ( getAutoPlacement, user 2026-11-16 ) for a core ToolbarDropdownMenu of a block toolbar ( align,
 * heading level ): above the toggle when the menu fits there, else under the block when it fits there, else under the
 * toggle. Decided in the toggle click, the one that opens the menu ( core DropdownMenu calls
 * `toggleProps.onClick` in its toggle handler ), so the menu is placed before its first paint.
 *
 * @param {Object} options
 * @param {string} options.key          The menu's size memory key ( the size measured on the last open ).
 * @param {number} options.itemCount    The menu items, for the first open's estimate.
 * @param {Object} options.popoverProps The menu's own popover props.
 * @param {Object} options.toggleProps  The menu's own toggle props.
 * @return {{popoverProps: Object, toggleProps: Object}} The props for ToolbarDropdownMenu.
 */
export const useToolbarMenuPlacement = ( {
	key,
	itemCount = 1,
	popoverProps = null,
	toggleProps = null,
} ) => {
	const [ placement, setPlacement ] = useState( null );
	const { ref: blockAnchorRef, anchorMode } = useAnchorRefContext();
	const { clientId } = useBlockEditContext();
	const rootElement = useRootElementContext();
	const latest = useRef();
	latest.current = { blockAnchorRef, anchorMode, clientId, rootElement };

	return useMemo( () => {
		const measure = ( element ) => {
			if ( ! element ) {
				return;
			}
			const rect = element.getBoundingClientRect();
			if ( rect.width && rect.height ) {
				popoverSizes.set( `menu:${ key }`, {
					width: rect.width,
					height: rect.height,
				} );
			}
		};

		const onClick = ( event ) => {
			toggleProps?.onClick?.( event );
			const trigger = event.currentTarget;
			const toolbar = getToolbarElement( trigger );
			const {
				blockAnchorRef: anchorRef,
				anchorMode: toolbarAnchorMode,
				clientId: blockClientId,
				rootElement: root,
			} = latest.current;
			// the toolbar's anchorMode: 'trigger' ( section, hero, navigation ) stays at the toggle, above it first;
			// 'block' next to the block; the rest is auto
			const isTriggerOnly = toolbarAnchorMode === 'trigger';
			const block =
				anchorRef?.current ??
				( blockClientId
					? root?.querySelector?.(
							`[data-block="${ blockClientId }"]`
					  )
					: null ) ??
				null;
			const popoverSize = popoverSizes.get( `menu:${ key }` ) ?? {
				width: MENU_DEFAULT_WIDTH,
				height: itemCount * MENU_ITEM_HEIGHT + MENU_PADDING,
			};
			const { mode, position } =
				toolbarAnchorMode === 'block' && block
					? {
							mode: 'block',
							position: getBlockPosition( block, toolbar ),
					  }
					: getAutoPlacement( {
							trigger,
							block: isTriggerOnly ? null : block,
							toolbar,
							popoverSize,
					  } );

			if ( mode !== 'block' ) {
				setPlacement( {
					placement:
						position === 'top center'
							? 'top-start'
							: 'bottom-start',
				} );
				return;
			}
			// next to the block, its toolbar included ( the menu covers neither ), read while the menu is open
			setPlacement( {
				placement:
					position === 'top center' ? 'top-start' : 'bottom-start',
				anchor: {
					getBoundingClientRect: () =>
						withToolbarRect(
							block.getBoundingClientRect(),
							block,
							toolbar
						),
					ownerDocument: block.ownerDocument,
					contextElement: block,
				},
			} );
		};

		return {
			popoverProps: { ...popoverProps, ...placement, ref: measure },
			toggleProps: { ...toggleProps, onClick },
		};
	}, [ itemCount, key, placement, popoverProps, toggleProps ] );
};

// while the mouse is over one of these the popover keeps its position ( changing the value can move the block and the
// toolbar with it )
const PINNED_CONTROLS_SELECTOR =
	'.components-base-control, .kubio-control, button, input, select';

export const ToolbarPopover = ( {
	label,
	icon,
	children,
	onClose = noop,
	onOpen = noop,
	classNameBase = null,
	selectorToIgnoreOnClickOutside = null,
	customButton = null,
	popupRef = null,
	withLinkedNotice = false,
	anchorRef: anchorRefProp = null,
	// where the popover opens ( ToolbarPopoverAnchorMode ): the toolbar's anchorMode ( toolbarFactory ) by default, auto
	// when it has none: above the trigger, under the block, or under the trigger ( getAutoPlacement ). trigger / block:
	// always there
	anchorMode: anchorModeProp,
	expectedHeight = '100px',
	isActive = false,
	focusOnMount = false,
	// the popover width ( KubioPopover sizes: small 260, medium 300, large 380, auto )
	size = 'medium',
	// a width instead of the size ( e.g. the link popovers, 340 )
	width,
	// KubioPopup: render the popover in its own slot at the end of the body ( a popover opened from inside another
	// popover, e.g. the link format of a rich text field, would open under it otherwise )
	customSlotProps,
	// false: the content scrolls itself ( e.g. the icon picker list ), the popover content doesn't scroll and gives it
	// the available height instead, so there is only one scroll
	scrollable = true,
} ) => {
	const buttonRef = useRef();
	const contentRef = useRef();

	const { ref: anchorRefContextValue, anchorMode: toolbarAnchorMode } =
		useAnchorRefContext();
	// outside toolbarFactory's provider ( e.g. the rich text formats, format-library ): the block of the block edit
	// context, found like toolbarFactory does
	const { clientId: editClientId } = useBlockEditContext();
	const rootElement = useRootElementContext();
	const getBlockAnchor = () =>
		anchorRefContextValue?.current ??
		( editClientId
			? rootElement?.querySelector( `[data-block="${ editClientId }"]` )
			: null ) ??
		null;
	// the block element now: the block can render a new element while the popover is open ( e.g. the heading effect
	// set to None, 62344 ), the old one is detached and measures 0 ( the popover jumped to the canvas corner )
	const currentBlockAnchorRef = useRef( null );
	currentBlockAnchorRef.current = anchorRefContextValue?.current ?? null;
	// the popover setting first, then the toolbar one ( toolbarFactory ), auto by default
	const anchorMode = anchorModeProp ?? toolbarAnchorMode ?? 'auto';
	// auto: hidden until the popover stops moving ( its anchor is decided, the positioning settled ), then faded in
	const [ isPlacing, setIsPlacing ] = useState( false );
	// auto, the first time this popover opens: its size is not known, the placement is decided once it is measured
	const needsPlacementRef = useRef( false );

	const [ isOpen, setIsOpen ] = useState( false );
	const [ position, setPosition ] = useState( 'bottom center' );
	// the block toolbar, when the popover is anchored to the block
	const toolbarElementRef = useRef( null );
	const [ followAnchor, setFollowAnchor ] = useState( null );
	// the anchor position while the mouse is over a control of the popover ( null when the popover follows the anchor )
	const pinnedRectRef = useRef( null );
	const isOverControlRef = useRef( false );
	const waitsForReleaseRef = useRef( false );

	const internalOnClose = () => {
		setIsOpen( false );
		setFollowAnchor( null );
		pinnedRectRef.current = null;
		onClose();
	};

	const ignoredSelectors = useMemo( () => {
		return [
			'.media-modal.wp-core-ui,.wp-uploader-browser',
			'.kubio-url-control__popover,.kubio-options-popover',
			selectorToIgnoreOnClickOutside,
		]
			.filter( Boolean )
			.join( ',' );
	}, [ selectorToIgnoreOnClickOutside ] );

	// the anchor element ( the trigger, the given anchorRef or the block )
	const anchorElementRef = useRef( null );

	const pinPosition = () => {
		isOverControlRef.current = true;
		const anchor = anchorElementRef.current;
		if ( anchor?.getBoundingClientRect && ! pinnedRectRef.current ) {
			pinnedRectRef.current = withToolbarRect(
				anchor.getBoundingClientRect(),
				anchor,
				toolbarElementRef.current
			);
		}
	};

	const unpinPosition = ( event ) => {
		isOverControlRef.current = false;

		// a drag started on a control ( e.g. a range ) keeps the popover pinned until the mouse is released outside of
		// the controls
		if ( event.buttons ) {
			if ( ! pinnedRectRef.current || waitsForReleaseRef.current ) {
				return;
			}

			waitsForReleaseRef.current = true;
			event.currentTarget.ownerDocument.addEventListener(
				'pointerup',
				() => {
					waitsForReleaseRef.current = false;
					if ( ! isOverControlRef.current ) {
						pinnedRectRef.current = null;
					}
				},
				{ once: true }
			);
			return;
		}

		pinnedRectRef.current = null;
	};

	const onPointerOver = ( event ) => {
		const control = event.target?.closest?.( PINNED_CONTROLS_SELECTOR );
		if ( control && event.currentTarget.contains( control ) ) {
			pinPosition();
		} else {
			unpinPosition( event );
		}
	};

	// anchors the popover: to the block ( and its toolbar ), or to the trigger / the given anchor
	const applyAnchor = ( mode, forcedPosition = null ) => {
		const findToolbar = () => getToolbarElement( buttonRef.current );
		let anchor;
		if ( mode === 'block' ) {
			anchor = getBlockAnchor();
		} else {
			anchor = ( anchorRefProp ?? buttonRef ).current;
		}
		anchorElementRef.current = anchor;
		// next to the block, the toolbar is part of the anchor ( the popover covers neither )
		toolbarElementRef.current = mode === 'block' ? findToolbar() : null;

		if ( forcedPosition ) {
			setPosition( forcedPosition );
		} else if ( mode === 'block' ) {
			setPosition(
				getBlockPosition( anchor, toolbarElementRef.current )
			);
		} else {
			// the toolbar trigger opens upward, a given anchor keeps below first
			setPosition( getPositionForAnchor( anchor, ! anchorRefProp ) );
		}

		// the popover follows the anchor ( scroll, resize ), except while the mouse is over a control: the controls can move
		// or resize the block ( offsets, height, spacing ) and the toolbar follows the block, the control must not move away
		const getAnchor = () => {
			if ( anchor?.isConnected ) {
				return anchor;
			}
			// the block rendered a new element while the popover is open
			if ( mode === 'block' && currentBlockAnchorRef.current ) {
				return currentBlockAnchorRef.current;
			}
			return anchor;
		};
		setFollowAnchor(
			anchor?.getBoundingClientRect
				? {
						getBoundingClientRect: () => {
							const currentAnchor = getAnchor();
							anchorElementRef.current = currentAnchor;
							const rect =
								pinnedRectRef.current ??
								withToolbarRect(
									currentAnchor.getBoundingClientRect(),
									currentAnchor,
									toolbarElementRef.current
								);
							return keepInViewportHorizontally(
								rect,
								currentAnchor,
								contentRef.current?.closest(
									'.components-popover'
								)?.offsetWidth
							);
						},
						// used by the positioning for the iframe offset ( e.g. anchored to the block in the canvas )
						get contextElement() {
							return getAnchor();
						},
						get ownerDocument() {
							return getAnchor().ownerDocument;
						},
				  }
				: null
		);
	};

	const internalOnOpen = () => {
		const blockAnchor = getBlockAnchor();
		let mode = 'trigger';
		let openPosition = null;
		let placing = false;
		if ( anchorRefProp ) {
			// the given anchor wins
		} else if ( anchorMode === 'block' ) {
			if ( blockAnchor ) {
				mode = 'block';
			}
		} else if ( anchorMode === 'auto' ) {
			// above the trigger, under the block, or under the trigger ( getAutoPlacement ); the first time the size is not
			// known: hidden above the trigger until it is measured
			const knownSize = popoverSizes.get( label );
			placing = true;
			needsPlacementRef.current = ! ( knownSize && buttonRef.current );
			if ( knownSize && buttonRef.current ) {
				const placement = getAutoPlacement( {
					trigger: buttonRef.current,
					block: blockAnchor,
					toolbar: getToolbarElement( buttonRef.current ),
					popoverSize: knownSize,
				} );
				mode = placement.mode;
				openPosition = placement.position;
			} else {
				openPosition = 'top center';
			}
		}
		applyAnchor( mode, openPosition );
		setIsPlacing( placing );
		setIsOpen( true );
		onOpen();
	};

	// the popover size, once it is rendered: remembered for the next openings; the first time ( auto, placing ) the auto
	// placement is decided with it. Decided before it is painted, shown once placed
	useLayoutEffect( () => {
		if ( ! isOpen || ! contentRef.current ) {
			return;
		}
		// the whole popover, as tall as its content can be ( the resize squeezes it to the room where it is first
		// placed, the content scrolls inside: its scroll height, up to its max height, 50vh )
		const content = contentRef.current;
		const popoverElement = content.closest( '.components-popover' );
		const rect = ( popoverElement ?? content ).getBoundingClientRect();
		const chromeHeight = popoverElement
			? Math.max( 0, rect.height - content.offsetHeight )
			: 0;
		const contentHeight = Math.min(
			content.scrollHeight,
			// eslint-disable-next-line no-undef
			window.innerHeight * CONTENT_MAX_HEIGHT_RATIO
		);
		const popoverContentHeight =
			popoverElement?.querySelector( '.components-popover__content' )
				?.scrollHeight ?? 0;
		const popoverSize = {
			width: rect.width,
			height: Math.max(
				rect.height,
				contentHeight + chromeHeight,
				Math.min(
					popoverContentHeight,
					contentHeight + CONTENT_VERTICAL_PADDING * 2
				)
			),
		};
		if ( popoverSize.height && popoverSize.width ) {
			popoverSizes.set( label, popoverSize );
		}
		if ( ! isPlacing ) {
			return;
		}
		if (
			needsPlacementRef.current &&
			popoverSize.height &&
			popoverSize.width &&
			buttonRef.current
		) {
			needsPlacementRef.current = false;
			const placement = getAutoPlacement( {
				trigger: buttonRef.current,
				block: getBlockAnchor(),
				toolbar: getToolbarElement( buttonRef.current ),
				popoverSize,
			} );
			if (
				placement.mode !== 'trigger' ||
				placement.position !== 'top center'
			) {
				applyAnchor( placement.mode, placement.position );
			}
		}
		// shown once the popover is still: the same place and size two frames in a row ( the positioning runs after
		// the render, the anchor switch and the resize move it a few times ), at most PLACING_MAX_FRAMES frames
		let frame;
		let previousBox = null;
		let frames = 0;
		const waitUntilStill = () => {
			const box = contentRef.current
				?.closest( '.components-popover' )
				?.getBoundingClientRect();
			const boxKey = box
				? [ box.left, box.top, box.width, box.height ]
						.map( Math.round )
						.join( ',' )
				: null;
			frames++;
			if (
				( boxKey && boxKey === previousBox ) ||
				frames >= PLACING_MAX_FRAMES
			) {
				setIsPlacing( false );
				return;
			}
			previousBox = boxKey;
			frame = window.requestAnimationFrame( waitUntilStill );
		};
		frame = window.requestAnimationFrame( waitUntilStill );
		return () => window.cancelAnimationFrame( frame );
		// only when the popover opens ( the anchor is decided once, the block can change while it is open )
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [ isOpen ] );

	return (
		<>
			{ ! customButton && (
				<ToolbarButton
					icon={ icon }
					label={ label }
					ref={ buttonRef }
					className={ classNames( {
						[ `${ classNameBase }-button` ]: classNameBase,
					} ) }
					isPressed={ isActive || isOpen }
				/>
			) }
			{ customButton &&
				customButton( {
					ref: buttonRef,
					isPressed: isOpen,
					className: classNameBase ? `${ classNameBase }-button` : '',
				} ) }

			<KubioPopover
				size={ size }
				width={ width }
				customSlotProps={ customSlotProps }
				className={ classNames( {
					'kubio-toolbar-popover': true,
					// KubioPopup renders the popover before it calls onOpen ( from an effect, after the paint ): hidden
					// until internalOnOpen placed it, else its first frame shows under the trigger, then it jumps
					'is-placing': isPlacing || ! isOpen,
					[ `${ classNameBase }-popover` ]: classNameBase,
				} ) }
				position={ position }
				buttonRef={ buttonRef }
				anchorRef={ followAnchor ? null : anchorRefProp ?? buttonRef }
				anchor={ followAnchor ?? undefined }
				onClose={ internalOnClose }
				onOpen={ internalOnOpen }
				ref={ popupRef ? popupRef : undefined }
				selectorToIgnoreOnClickOutside={ ignoredSelectors }
				resize={ true }
				shift={ false }
				// core's own fade in animates an inline opacity, over the is-placing class: the popover faded in while it
				// was being placed, then out and in again ( the toolbar popover's own fade, style.scss )
				animate={ false }
				focusOnMount={ focusOnMount }
			>
				<div
					className={ classNames( 'kubio-toolbar-popover-content', {
						'kubio-toolbar-popover-content--fill': ! scrollable,
					} ) }
					ref={ contentRef }
					onPointerOver={ onPointerOver }
					onPointerLeave={ unpinPosition }
				>
					{ ! isOpen && (
						<div
							className="kubio-toolbar-popover-content-placeholder"
							style={ { height: expectedHeight } }
						/>
					) }
					{ isOpen && (
						<>
							{ /* the state the controls edit, when it is not the normal one ( the sticky navigation ) */ }
							<ToolbarAncestorNotice />
							{ children }
							{ withLinkedNotice && <ToolbarLinkedNotice /> }
						</>
					) }
				</div>
			</KubioPopover>
		</>
	);
};

export const ToolbarStylePopover = ( { children, ...props } ) => {
	return (
		<ToolbarPopover
			classNameBase="kubio-style-popover"
			icon={ styleBrushIcon }
			label={ __( 'Style', 'kubio' ) }
			withLinkedNotice={ true }
			{ ...props }
		>
			{ children }
		</ToolbarPopover>
	);
};

export const ToolbarBackgroundStylePopover = ( {
	children,
	expectedHeight,
} ) => {
	return (
		<ToolbarPopover
			classNameBase="kubio-style-popover"
			icon={ paintBucketIcon }
			label={ __( 'Background Style', 'kubio' ) }
			withLinkedNotice={ true }
			expectedHeight={ expectedHeight }
		>
			{ children }
		</ToolbarPopover>
	);
};

export const ToolbarEffectsPopover = ( { children, ...props } ) => {
	return (
		<ToolbarPopover
			classNameBase="kubio-effects-popover"
			icon={ animationIcon }
			label={ __( 'Effects', 'kubio' ) }
			withLinkedNotice={ true }
			{ ...props }
		>
			{ children }
		</ToolbarPopover>
	);
};
