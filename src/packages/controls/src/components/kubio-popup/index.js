import { Popover } from '@wordpress/components';
import {
	useCallback,
	useRef,
	useState,
	useEffect,
	useImperativeHandle,
	useLayoutEffect,
	forwardRef,
	createPortal,
	useMemo,
	createContext,
	useContext,
} from '@wordpress/element';
import { generateId, useOnClickOutside } from '@kubio/utils';
import _, { isUndefined, merge } from 'lodash';
import { useInstanceId, usePrevious } from '@wordpress/compose';
import classnames from 'classnames';
import {
	PopupNestingContextProvider,
	usePopupNestingContext,
} from '@kubio/core';

// the slot of the closest KubioPopup that renders in its own slot ( customSlotProps.enabled ): the popovers opened
// inside it ( e.g. the url suggestions of a link field ) render there too, on top, instead of in place where the
// popup content clips them
const KubioPopupSlotContext = createContext( undefined );
export const useKubioPopupSlotName = () => useContext( KubioPopupSlotContext );

// the content element of the closest KubioPopup: a popup opened inside another one ( e.g. the text color of a rich
// text field in a toolbar popover ) opens above it. The popovers render in different containers ( the core fallback
// container, the popup slots, some of them stacking contexts ) and the order in the page decided, so a nested popover
// could open behind its parent: a nested popup gets its own slot and is raised above its parent ( 62363 )
const KubioPopupParentContext = createContext( null );

const getPopoverElement = ( ref ) =>
	ref?.current?.closest( '.components-popover' );

// the z-index of an element in the page: the one of its outermost positioned ancestor with a z-index
const getPageZIndex = ( element ) => {
	const { body, defaultView } = element.ownerDocument;
	let zIndex = 0;
	for (
		let node = element;
		node && node !== body;
		node = node.parentElement
	) {
		const style = defaultView.getComputedStyle( node );
		if ( style.position !== 'static' && style.zIndex !== 'auto' ) {
			zIndex = parseInt( style.zIndex ) || 0;
		}
	}
	return zIndex;
};

// the modals a popup can open: a click in them does not close the popup
const MODALS_OVER_POPUPS =
	'.media-modal, .media-modal-backdrop, .components-modal__screen-overlay';

const defaultCustomSlotProp = {
	className: null,
	enabled: false,
	style: {},
};

function KubioPopup_(
	{
		children,
		buttonRef,
		onClose: afterClose = _.noop,
		onOpen: afterOpen = _.noop,
		selectorToIgnoreOnClickOutside = null,
		anchorRef = null,
		className,
		shift = true,
		flip = true,
		offset = 6,
		// opened inside another popup: beside it ( right, left when the right has no room ), the top on the anchor,
		// not over it ( the cogs, 62554 ). Outside a popup the position applies
		besideParent = false,
		customSlotProps: slotProps,
		...props
	},
	ref
) {
	const [ isVisible, toggleVisibility ] = useState( false );
	const previousVisibleState = usePrevious( isVisible );

	const popupAnchorRef = anchorRef?.current;
	const popperRef = useRef();
	const instanceIdClass = useInstanceId( KubioPopup_, 'kubio-popup' );

	const classes = classnames( className, instanceIdClass, 'kubio-popup' );

	const parentPopperRef = useContext( KubioPopupParentContext );
	const isNested = !! parentPopperRef;

	const customSlotProps = useMemo(
		() =>
			merge(
				{},
				defaultCustomSlotProp,
				// a nested popup in its own slot: a container of its own, raised above the parent below
				isNested ? { enabled: true } : {},
				slotProps
			),
		[ slotProps, isNested ]
	);

	const { instanceClassesWithChildrenSelector, contextProvider } =
		usePopupNestingContext( instanceIdClass );

	const onOpen = useCallback( () => {
		toggleVisibility( true );
	}, [ toggleVisibility ] );

	useImperativeHandle( ref, () => ( {
		close: () => {
			toggleVisibility( false );
		},
		toggle: ( newValue ) => {
			toggleVisibility( newValue );
		},
	} ) );

	const onClose = useCallback(
		( event ) => {
			const target = event?.target;

			//if the user clicked on the button ref let the button onClick handle the open/close logic so the popover
			//does not change visibility from two places. This can lead to unexpected behaviour like clicking on the button
			//only opening the popup.
			const clickedPopper =
				target && target.closest( instanceClassesWithChildrenSelector );

			if (
				buttonRef?.current &&
				target &&
				( buttonRef.current.contains( target ) || clickedPopper )
			) {
				return;
			}
			if (
				selectorToIgnoreOnClickOutside &&
				target?.closest( selectorToIgnoreOnClickOutside )
			) {
				return;
			}
			// a modal opened from the popup ( the media library, a pro modal ) is over it, not outside it: closing the
			// popup took the media library's picker with it, the library went blank on a pick
			if ( target?.closest( MODALS_OVER_POPUPS ) ) {
				return;
			}
			toggleVisibility( false );
		},
		[
			instanceClassesWithChildrenSelector,
			buttonRef,
			selectorToIgnoreOnClickOutside,
		]
	);

	useOnClickOutside( popperRef, onClose );

	// above the parent popup: its page z-index + 1, on its own slot container, so the popovers opened inside it ( a
	// core Dropdown, e.g. a gradient stop's color picker ) are above the parent too. The default editor does not
	// position the containers ( the kubio editor's css does ): positioned here the same way ( 62503: on the popover
	// only, the stop's picker rendered in the same container stayed under the gradient settings popup ). Without a
	// container: on the popover
	useLayoutEffect( () => {
		const popover = getPopoverElement( popperRef );
		const parentPopover = getPopoverElement( parentPopperRef );
		if ( ! isVisible || ! popover || ! parentPopover ) {
			return;
		}
		const parentZIndex = getPageZIndex( parentPopover );
		if ( getPageZIndex( popover ) > parentZIndex ) {
			return;
		}
		const container = popover.closest( '.kubio-popover-slot-container' );
		if (
			container &&
			container.ownerDocument.defaultView.getComputedStyle( container )
				.position === 'static'
		) {
			Object.assign( container.style, {
				position: 'fixed',
				top: '0',
				left: '0',
			} );
		}
		( container || popover ).style.zIndex = parentZIndex + 1;
	}, [ isVisible, parentPopperRef ] );

	const handleButtonClick = useCallback( () => {
		if (
			buttonRef?.current?.disabled ||
			buttonRef?.current?.classList.contains( 'disabled' ) ||
			buttonRef?.current?.hasAttribute( 'disabled' )
		) {
			return;
		}

		if ( isVisible ) {
			onClose();
		} else {
			onOpen();
		}
	}, [ buttonRef, isVisible, onClose, onOpen ] );

	//callback to tell parent the state of popup visibility
	useEffect( () => {
		if ( isUndefined( previousVisibleState ) ) {
			return;
		}

		if ( previousVisibleState !== isVisible ) {
			if ( isVisible ) {
				return afterOpen();
			}
			return afterClose();
		}
	}, [ afterClose, afterOpen, isVisible, previousVisibleState ] );

	useEffect( () => {
		const node = buttonRef?.current;
		if ( node ) {
			node.addEventListener( 'click', handleButtonClick );
			return () => {
				if ( node ) {
					node.removeEventListener( 'click', handleButtonClick );
				}
			};
		}
	}, [ buttonRef, handleButtonClick ] );

	// one generated slot name per popup ( a new name on every render remounted the slot and the popover )
	const generatedSlotName = useMemo(
		() => `kubio-popup-slot-` + generateId(),
		[]
	);
	const customSlotName = customSlotProps.name ?? generatedSlotName;

	// beside the parent popup: the parent's left / width, the anchor's top / height
	const besideParentAnchor = useMemo( () => {
		if ( ! besideParent || ! isNested ) {
			return null;
		}
		const getAnchorElement = () => anchorRef?.current ?? buttonRef?.current;
		return {
			getBoundingClientRect: () => {
				const anchorElement = getAnchorElement();
				const anchorRect = anchorElement.getBoundingClientRect();
				const parentRect =
					getPopoverElement(
						parentPopperRef
					)?.getBoundingClientRect();
				if ( ! parentRect ) {
					return anchorRect;
				}
				return new anchorElement.ownerDocument.defaultView.DOMRect(
					parentRect.left,
					anchorRect.top,
					parentRect.width,
					anchorRect.height
				);
			},
			get ownerDocument() {
				return getAnchorElement()?.ownerDocument;
			},
			get contextElement() {
				return getAnchorElement();
			},
		};
	}, [ besideParent, isNested, anchorRef, buttonRef, parentPopperRef ] );

	const placementProps = besideParentAnchor
		? {
				anchor: besideParentAnchor,
				anchorRef: undefined,
				position: undefined,
				placement: 'right-start',
		  }
		: { anchorRef: popupAnchorRef };

	const popover = isVisible && (
		<Popover
			// core focuses the first field / button on open ( a focus ring on it, user 2026-12-02 ): the popover itself,
			// tab still goes in
			focusOnMount="container"
			{ ...props }
			{ ...placementProps }
			className={ classes }
			offset={ offset }
			shift={ shift }
			__unstableSlotName={
				customSlotProps.enabled ? customSlotName : undefined
			}
			flip={ flip }
		>
			<PopupNestingContextProvider value={ contextProvider }>
				<KubioPopupParentContext.Provider value={ popperRef }>
					{ customSlotProps.enabled ? (
						<KubioPopupSlotContext.Provider
							value={ customSlotName }
						>
							<div ref={ popperRef }>{ children }</div>
						</KubioPopupSlotContext.Provider>
					) : (
						<div ref={ popperRef }>{ children }</div>
					) }
				</KubioPopupParentContext.Provider>
			</PopupNestingContextProvider>
		</Popover>
	);

	return (
		<>
			{ customSlotProps.enabled &&
				createPortal(
					<div
						style={ customSlotProps.style }
						className={ classnames(
							'kubio-popover-slot-container',
							customSlotProps.className
						) }
					>
						<Popover.Slot name={ customSlotName } />
					</div>,
					document.body
				) }
			{ customSlotProps.enabled ? (
				// core takes the slot name from its context first ( the rich text fields set one ): without our name
				// there, the popover asked for a slot that is not there and fell back to the body, under its parent
				<Popover.__unstableSlotNameProvider value={ customSlotName }>
					{ popover }
				</Popover.__unstableSlotNameProvider>
			) : (
				popover
			) }
		</>
	);
}
const KubioPopup = forwardRef( KubioPopup_ );
export { KubioPopup };
