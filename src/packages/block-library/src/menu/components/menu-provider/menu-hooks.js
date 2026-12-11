import { useMenuBlockEditor, useMenusLocations } from '@kubio/menu-data';
import { isGutentagPrefixed } from '@kubio/utils';
import { useSelect } from '@wordpress/data';
import {
	useCallback,
	useEffect,
	useMemo,
	useRef,
	useState,
} from '@wordpress/element';
import { find, first, get, isUndefined } from 'lodash';

const useMenuCurrentContent = () => {
	const { items } = useMenuBlockEditor();

	const currentItems = useRef( [] );
	const ready = useRef( false );

	useEffect( () => {
		ready.current = true;
		if ( isUndefined( items ) ) {
			return;
		}

		currentItems.current = items;
	}, [ items ] );

	return {
		currentItems: currentItems.current,
		ready: ready.current,
	};
};
const useMenuOnInput = () => {
	const { onInput } = useMenuBlockEditor();

	return useCallback(
		( nextBlocks ) => {
			onInput( nextBlocks );
		},
		[ onInput ]
	);
};

const useMenuOnChange = () => {
	const { onChange } = useMenuBlockEditor();

	return useCallback(
		( nextBlocks ) => {
			onChange( nextBlocks );
		},
		[ onChange ]
	);
};

const useCurrentMenuIdentifiers = ( id, location, onChangeMenuId = null ) => {
	const { menuLocations, isResolvingLocation } = useMenusLocations();
	const [ foundLocation, setFoundLocation ] = useState(
		() => find( menuLocations, { name: location } ) || null
	);
	const [ menuId, setMenuId ] = useState( -1 );

	useEffect( () => {
		if ( location && menuLocations !== null ) {
			const newLocation = find( menuLocations, { name: location } );
			const locationMenu = newLocation?.menu;
			if ( locationMenu === -1 || locationMenu !== menuId ) {
				setFoundLocation( newLocation );
				setMenuId( locationMenu );
			}
		} else {
			setMenuId( id );
		}
	}, [ id, menuLocations, location, menuId ] );

	const onSelect = ( nextId ) => {
		setMenuId( nextId );
		// the menu items get their own menu ( the location gets it too only if it has no menu )
		if ( onChangeMenuId ) {
			onChangeMenuId( nextId );
		}
	};

	return {
		isResolvingLocations: isResolvingLocation,
		onSelect,
		foundLocation,
		menuId,
	};
};

const mainLocations = [ 'header-menu', 'footer-menu' ];
const useDetectMenuLocation = ( clientId, fallback = '' ) => {
	const foundLocationRef = useRef( null );
	foundLocationRef.current = useSelect(
		( select ) => {
			if ( foundLocationRef.current !== null ) {
				return foundLocationRef.current;
			}

			const {
				getBlockParents,
				getBlock,
				getClientIdsWithDescendants,
				getBlocksByClientId,
			} = select( 'core/block-editor' );
			const parents = getBlockParents( clientId );
			const root = getBlock( first( parents ) );
			const descendants = getClientIdsWithDescendants( [ clientId ] );
			const descendantsBlocks = getBlocksByClientId( descendants );

			const { location: currentLocation } =
				getBlock( clientId ).attributes;

			let foundLocation_ = '';
			let isSecondary = false;
			descendantsBlocks.filter( Boolean ).forEach( ( item ) => {
				const location = get( item, 'attributes.location', null );

				if (
					item &&
					item?.name === 'kubio/menu-items' &&
					mainLocations.includes( location )
				) {
					isSecondary = true;
				}
			} );

			if ( isGutentagPrefixed( root?.name ) ) {
				if ( root.name.indexOf( '/header' ) !== -1 ) {
					if (
						currentLocation &&
						currentLocation.indexOf( 'header' ) !== -1
					) {
						return currentLocation;
					}

					foundLocation_ = isSecondary
						? 'header-menu-secondary'
						: 'header-menu';
				}

				if ( root.name.indexOf( '/footer' ) !== -1 ) {
					if (
						currentLocation &&
						currentLocation.indexOf( 'footer' ) !== -1
					) {
						return currentLocation;
					}

					foundLocation_ = isSecondary
						? 'footer-menu-secondary'
						: 'footer-menu';
				}
			}

			if ( foundLocation_ ) {
				return foundLocation_;
			}

			return fallback;
		},
		[ clientId ]
	);

	return useMemo( () => foundLocationRef.current, [ clientId ] );
};

export {
	useCurrentMenuIdentifiers,
	useDetectMenuLocation,
	useMenuCurrentContent,
	useMenuOnChange,
	useMenuOnInput,
	useMenusLocations,
};
