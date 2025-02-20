import { STORE_KEY } from '@kubio/constants';
import {
	useActiveMedia,
	useDebounce,
	useDeepMemo,
	useKubioBlockContext,
	useOnClickOutside,
	useOwnerDocumentContext,
} from '@kubio/core';
import { useCurrentInspectorTab } from '@kubio/inspectors';
import { Dropdown, MenuGroup, MenuItem } from '@wordpress/components';
import { createHigherOrderComponent } from '@wordpress/compose';
import { useDispatch, useSelect } from '@wordpress/data';
import {
	createPortal,
	memo,
	useCallback,
	useEffect,
	useMemo,
	useRef,
	useState,
} from '@wordpress/element';
import { addFilter, applyFilters } from '@wordpress/hooks';
import { __, sprintf } from '@wordpress/i18n';
import classNames from 'classnames';
import _, { isFunction, noop } from 'lodash';
import { useUIOverlayFocus } from '../../../common/hooks/use-ui-overlay-focus';
import { generalMenuItems } from './config';
import { wpVersionCompare } from '@kubio/utils';

const disabledElements = [
	// add css class selector in this list to disable Right Click Menu for that selector
	'.h-template-part-overlay',
	'.kubio-dropdown-with-hover',
	'.h-template-part-overlay__container',
	'.wp-block.is-selected *:not(.wp-block).rich-text, .wp-block.is-selected.rich-text',
];

const forceClickForElements = [
	'.h-template-part-overlay',
	'.h-template-part-overlay__container',
];

const RightClickMenuWrapper = memo( () => {
	const { dataHelper } = useKubioBlockContext();
	const { block } = dataHelper;
	const blockName = block.name;

	let allowedRightClick =
		blockName.split( '/' )[ 0 ] === 'kubio' ||
		blockName.split( '/' )[ 0 ] === 'core';

	allowedRightClick = applyFilters(
		'kubio.allowedRightClick',
		allowedRightClick,
		dataHelper
	);

	if ( ! allowedRightClick || ! window?.isKubioBlockEditor ) {
		return <></>;
	}

	return <RightClickMenu dataHelper={ dataHelper } />;
} );
const isBelowWp6_3 = wpVersionCompare( '6.3.1', '<' );
const RightClickMenu = memo( ( { dataHelper } ) => {
	const pointerRef = useRef();
	const popupContentRef = useRef();
	const baseClass = 'kubio-right-click-menu';
	const popoverBaseClass = `${ baseClass }__popover`;

	const { ownerDocument } = useOwnerDocumentContext();
	// const [xPos, setXPos] = useState('0px');
	// const [yPos, setYPos] = useState('0px');
	const [ position, setPosition ] = useState( { top: 0, left: 0 } );
	const [ showRightClickMenu, setInternalShowRightClickMenu ] =
		useState( false );
	const buttonRef = useRef();
	const onClosePopup = () => {
		setShowRightClickMenu( false );
	};

	const buttonTimeoutRef = useRef();
	const setShowRightClickMenu = useCallback( ( newValue ) => {
		setInternalShowRightClickMenu( newValue );
		if ( newValue ) {
			clearTimeout( buttonTimeoutRef.current );
			buttonTimeoutRef.current = setTimeout( () => {
				buttonRef?.current?.click();
			}, 100 );
		}
	}, [] );

	const menuItems = applyFilters(
		'kubio.rightClickMenu.menuItems',
		generalMenuItems,
		dataHelper?.blockName
	);

	const noItems = menuItems.length === 0;
	const showContent = ! noItems && showRightClickMenu;

	const downArrowBlockRightClick = ( e ) => {
		const downArrow = e.target.closest( '.wp-block-kubio-downarrow' );
		// eslint-disable-next-line no-undef
		const newRightClickEvent = new MouseEvent( 'contextmenu', {
			clientX: e.pageX,
			clientY: e.pageY,
		} );
		downArrow.dispatchEvent( newRightClickEvent );
	};

	const handleContextMenu = useCallback(
		function ( e ) {
			const foundDisabledElements = disabledElements.find(
				( selector ) => {
					return e.target.closest( selector );
				}
			);

			if ( foundDisabledElements ) {
				const foundForceClickElements = forceClickForElements.find(
					( selector ) => {
						return e.target.closest( selector );
					}
				);
				if ( foundForceClickElements ) {
					e.preventDefault();
				}
				return;
			}

			e.preventDefault();
			e.stopPropagation();

			const left = e.pageX < 10 ? e.pageX + 25 : e.pageX + 15; // init and adjust x position
			const top = e.pageY + 10; // init and adjust y position

			const downArrowIcon = e.target.closest(
				'.wp-block-kubio-downarrow .wp-block-kubio-icon'
			);

			if ( downArrowIcon ) {
				downArrowBlockRightClick( e );
				return;
			}

			setPosition( {
				top,
				left,
			} );

			setShowRightClickMenu( true );
		},
		[ setShowRightClickMenu ]
	);

	const onMouseDown = useCallback( ( e ) => {
		if ( e.which !== 3 ) {
			return;
		}

		const foundDisabledElements = disabledElements.find( ( selector ) => {
			return e.target.closest( selector );
		} );

		if ( foundDisabledElements ) {
			return;
		}

		e.preventDefault();
	}, [] );

	useEffect( () => {
		if ( ownerDocument ) {
			const node = ownerDocument?.querySelector(
				`[data-block='${ dataHelper.clientId }']`
			);
			if ( node ) {
				node.addEventListener( 'contextmenu', handleContextMenu );
				node.addEventListener( 'mousedown', onMouseDown );
				return () => {
					node.removeEventListener(
						'contextmenu',
						handleContextMenu
					);
					node.removeEventListener( 'mousedown', onMouseDown );
				};
			}
		}
	}, [ dataHelper.clientId, handleContextMenu, onMouseDown, ownerDocument ] );

	const timeoutRef = useRef();
	const [ , setDummyState ] = useState();
	useEffect( () => {
		if ( showRightClickMenu ) {
			setDummyState( Math.random() );
		}
	}, [ showRightClickMenu ] );

	useEffect( () => {
		return () => {
			clearTimeout( timeoutRef.current );
		};
	}, [] );

	const popoverAnchor = ( () => {
		if ( ! pointerRef.current ) {
			return undefined;
		}
		const extraProps = {};
		if ( isBelowWp6_3 ) {
			extraProps.ownerDocument = pointerRef?.current?.ownerDocument;
		}
		return {
			contextElement: pointerRef.current,
			getBoundingClientRect() {
				return pointerRef?.current?.getBoundingClientRect();
			},
			...extraProps,
		};
	} )();
	const popoverProps = {
		position: 'bottom right',
		placement: 'bottom-start',
		flip: true,
		animate: false,
		className: popoverBaseClass,
		anchor: popoverAnchor,
	};

	const onClickOutside = useCallback( () => {
		setShowRightClickMenu( false );
	}, [ setShowRightClickMenu ] );

	useOnClickOutside( popupContentRef, onClickOutside );

	const onMouseOut = useDebounce( () => {
		if ( ! popupContentRef.current?.matches( ':hover' ) ) {
			setShowRightClickMenu( false );
		}
	}, 500 );

	const body = ownerDocument?.body;

	if ( ! showContent || ! body ) {
		return <></>;
	}

	return createPortal(
		<div
			ref={ pointerRef }
			className={ classNames( baseClass ) }
			style={ position }
		>
			{ pointerRef.current && (
				<Dropdown
					className="kubio-right-click-dropdown-with-options"
					key={ position.top + '--' + position.left }
					focusOnMount={ false }
					popoverProps={ popoverProps }
					onToggle={ setShowRightClickMenu }
					renderToggle={ ( { onToggle, isOpen } = {} ) => {
						return (
							<button
								className="kubio-right-click"
								ref={ buttonRef }
								onClick={ () => {
									if ( ! isOpen ) {
										onToggle();
									}
								} }
							></button>
						);
					} }
					renderContent={ () => {
						return (
							<div
								ref={ popupContentRef }
								className={ `${ popoverBaseClass }__content` }
								onMouseLeave={ onMouseOut }
							>
								<OptionsContent
									dataHelper={ dataHelper }
									menuItems={ menuItems }
									onClosePopup={ onClosePopup }
									ownerDocument={ ownerDocument }
								/>
							</div>
						);
					} }
				></Dropdown>
			) }
		</div>,
		body
	);
} );

function OptionsContent( {
	dataHelper,
	menuItems = [],
	onClosePopup,
	ownerDocument,
} ) {
	const actionHooks = useDispatch( 'core/block-editor' );
	const coreActionHooks = useDispatch( 'core' );
	const selectHooks = useSelect( ( select ) => {
		return select( 'core/block-editor' );
	} );
	const activeMedia = useActiveMedia();
	const [ , setDisplayedTab ] = useCurrentInspectorTab();
	const { debouncedShowOverlay } = useUIOverlayFocus();
	const { openSidebar = _.noop } = useDispatch( STORE_KEY ) || {};

	const onSelectPanel = useCallback(
		( tab, panelClass ) => {
			openSidebar( 'block-inspector' );
			setDisplayedTab( tab );
			debouncedShowOverlay( panelClass );
		},
		[ debouncedShowOverlay, openSidebar, setDisplayedTab ]
	);

	const mergedHooks = {
		...selectHooks,
		...actionHooks,
		...coreActionHooks,
		onSelectPanel,
	};

	//OptionsContent is remounted when the dropdown is visible so we only compute what items to show when mounted
	const computedMenuItems = useDeepMemo( () => {
		let groups = _.cloneDeep( menuItems );
		if ( ! Array.isArray( _.get( groups, '0' ) ) ) {
			groups = [ groups ];
		}
		const newGroups = [];
		groups.forEach( ( items ) => {
			const enabledItems = items.filter( ( item ) => {
				let enabled = _.get( item, 'enabled', true );
				if ( typeof enabled === 'function' ) {
					enabled = enabled( dataHelper, mergedHooks );
				}
				return enabled;
			} );
			if ( enabledItems.length > 0 ) {
				newGroups.push( enabledItems );
			}
		} );

		return newGroups;
	}, [] );

	return (
		<>
			{ computedMenuItems.map( ( group, index ) => {
				return (
					<MenuGroup key={ index }>
						{ group.map( ( item, itemIndex ) => {
							let label = item?.label;

							if ( isFunction( label ) ) {
								label = label( dataHelper );
							}

							const editItemLabel = sprintf(
								// translators: %s: block title
								__( 'Edit %s', 'kubio' ),
								dataHelper?.block?.title.toLowerCase()
							);

							const itemLabel =
								item?.label === 'edit' ? editItemLabel : label;
							const component = (
								<MenuItem
									key={ `${ index } - ${ itemIndex }` }
									onClick={ ( event ) => {
										item?.action( {
											dataHelper,
											hooks: mergedHooks,
											event,
											activeMedia,
											ownerDocument,
										} );
										onClosePopup();
									} }
								>
									{ itemLabel }
								</MenuItem>
							);
							return (
								<div key={ `${ index } - ${ itemIndex }` }>
									{ component }
								</div>
							);
						} ) }
					</MenuGroup>
				);
			} ) }
		</>
	);
}

const withRightClick = createHigherOrderComponent( ( BlockEdit ) => {
	return ( props ) => {
		if ( props.isKubioAIMode ) {
			return <BlockEdit { ...props } />;
		}

		return (
			<>
				<RightClickMenuWrapper />
				<BlockEdit { ...props } />
			</>
		);
	};
}, 'withRightClick' );

addFilter( 'editor.BlockListBlock', 'kubio.rightClick', withRightClick, 3 );

export { RightClickMenu };
