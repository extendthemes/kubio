import { LoadingPlaceholder, SmallPlaceholder } from '@kubio/controls';
import { MenuEntityProvider, useMenuBlockEditor } from '@kubio/menu-data';
import { useDispatch } from '@wordpress/data';
import { useLayoutEffect, useMemo, useRef, useState } from '@wordpress/element';
import { __ } from '@wordpress/i18n';
import classNames from 'classnames';
import { useCurrentMenuIdentifiers } from './menu-hooks';
import { MenuPlaceholder } from './menu-placeholder';
import { submenuIcon } from './submenu-icon';

const MenuItem = ( {
	item,
	items,
	nestedLevel,
	isFirst,
	displayPseudoSelectorsDiv = false,
	openedReversedFromParent = false,
	hideSubmenu,
} ) => {
	const [ isOpened, setIsOpened ] = useState( false );
	const [ openedReversed, setOpenedReverse ] = useState( false );
	const ref = useRef();
	const hasChildren = useMemo(
		() => items.find( ( child ) => child.parent === item.id ),
		[ item, items ]
	);

	const onHover = () => {
		const node = ref.current;
		if ( ! node || ! hasChildren || nestedLevel < 1 ) {
			return;
		}

		const nodeWindow = node.ownerDocument.defaultView;
		const rect = node.getBoundingClientRect();
		const subItemDoesNotFit =
			rect.left + node.offsetWidth + 300 > nodeWindow?.innerWidth;
		if ( ! openedReversed && subItemDoesNotFit ) {
			setOpenedReverse( true );
		}
		if ( openedReversed && ! subItemDoesNotFit ) {
			setOpenedReverse( false );
		}
	};

	return (
		// The editor preview of a menu item: the canvas handles the clicks, it is not keyboard navigation.
		// eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-noninteractive-element-interactions
		<li
			ref={ ref }
			style={ {
				'--kubio-menu-item-depth': nestedLevel,
			} }
			className={ classNames( {
				'menu-item-has-children': hasChildren,
				'current-menu-item': isFirst,
				open: isOpened,
			} ) }
			// eslint-disable-next-line jsx-a11y/mouse-events-have-key-events -- see above
			onMouseOver={ onHover }
			onClick={ ( e ) => {
				e.stopPropagation();
				e.preventDefault();
				if ( hasChildren ) {
					setIsOpened( ! isOpened );
				}
			} }
		>
			<div className="kubio-menu-item-link">
				{ /* the hover effect ( the line, the background ) of the dropdown menu items in the editor: every top level item,
				not only the first one ( the current item ), or the others had no hover effect in the editor */ }
				{ nestedLevel === 0 && displayPseudoSelectorsDiv && (
					<div
						className={ 'kubio-menu-item-link-editor-before-after' }
					/>
				) }
				<span
					dangerouslySetInnerHTML={ { __html: item?.label } }
				></span>
				{ hasChildren && ! hideSubmenu && submenuIcon }
			</div>
			{ hasChildren && (
				<ItemsList
					items={ items }
					parent={ item.id }
					nestedLevel={ nestedLevel + 1 }
					openedReversed={
						openedReversed || openedReversedFromParent
					}
					hideSubmenu={ hideSubmenu }
				/>
			) }
		</li>
	);
};

const ItemsList = ( {
	items = [],
	parent = 0,
	nestedLevel = 0,
	displayPseudoSelectorsDiv = false,
	openedReversed = false,
	hideSubmenu = false,
} ) => {
	const levelItems = useMemo(
		() => items.filter( ( item ) => item.parent === parent ),
		[ items, parent ]
	);

	const ulClassName = useMemo( () => {
		if ( parent === 0 ) {
			return classNames( 'kubio-has-gap-fallback' );
		}

		return classNames( 'kubio-submenu__container', {
			'open-reverse': openedReversed,
		} );
	}, [ parent, openedReversed ] );
	if ( ! levelItems.length ) {
		return (
			<SmallPlaceholder message={ __( 'Menu has no items', 'kubio' ) } />
		);
	}
	if ( nestedLevel > 0 && hideSubmenu ) {
		return <></>;
	}
	return (
		<ul className={ ulClassName }>
			{ levelItems.map( ( item, index ) => (
				<MenuItem
					item={ item }
					items={ items }
					key={ item.id }
					nestedLevel={ nestedLevel }
					isFirst={ parent === 0 && index === 0 }
					displayPseudoSelectorsDiv={ displayPseudoSelectorsDiv }
					openedReversedFromParent={ openedReversed }
					hideSubmenu={ hideSubmenu }
				/>
			) ) }
		</ul>
	);
};

const Component = ( {
	displayPseudoSelectorsDiv = false,
	hideSubmenu = false,
} ) => {
	const { isResolving, hasResolved, items } = useMenuBlockEditor();

	const [ showLoadingPlaceholder, setShowLoadingPlaceholder ] =
		useState( true );

	useLayoutEffect( () => {
		setShowLoadingPlaceholder( isResolving || ! hasResolved );
	}, [ hasResolved, isResolving ] );

	if ( showLoadingPlaceholder ) {
		return (
			<LoadingPlaceholder message={ __( 'Loading menu…', 'kubio' ) } />
		);
	}

	return (
		<ItemsList
			items={ items }
			hideSubmenu={ hideSubmenu }
			displayPseudoSelectorsDiv={ displayPseudoSelectorsDiv }
		/>
	);
};

const MenuProvider = ( {
	id,
	location,
	onChangeMenuId,
	clientId,
	menuClientId,
	displayPseudoSelectorsDiv = false,
	hideSubmenu,
} ) => {
	const { isResolvingLocations, foundLocation, onSelect, menuId } =
		useCurrentMenuIdentifiers( id, location, onChangeMenuId );

	const { selectBlock } = useDispatch( 'core/block-editor' );

	if ( isResolvingLocations ) {
		return (
			<LoadingPlaceholder
				message={ __( 'Loading locations…', 'kubio' ) }
			/>
		);
	}

	if ( location && foundLocation === null ) {
		return (
			<LoadingPlaceholder
				message={ __( 'Invalid Menu Location', 'kubio' ) }
			/>
		);
	}

	if ( ! menuId ) {
		return (
			<MenuPlaceholder
				onSelect={ onSelect }
				location={ foundLocation?.name }
				onChange={ () => selectBlock( menuClientId ) }
			/>
		);
	}

	return (
		<MenuEntityProvider id={ menuId }>
			<Component
				clientId={ clientId }
				displayPseudoSelectorsDiv={ displayPseudoSelectorsDiv }
				hideSubmenu={ hideSubmenu }
			/>
		</MenuEntityProvider>
	);
};

export { MenuProvider };
