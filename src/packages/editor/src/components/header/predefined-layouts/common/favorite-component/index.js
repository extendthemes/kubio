import { CanvasIcon } from '@kubio/controls';
import {
	memo,
	useCallback,
	useEffect,
	useMemo,
	useState,
} from '@wordpress/element';
import { useFavoritesData } from '../../contexts';
import _ from 'lodash';

const FavoriteComponent = memo( ( { type, id, relatedFavoriteId } ) => {
	const { favoritesDataByType, onAddToFavorites } = useFavoritesData();
	const currentValue = useMemo( () => {
		return _.get( favoritesDataByType, [ type, id ], false );
	}, [ favoritesDataByType ] );

	const [ internalValue, setInternalValue ] = useState( currentValue );

	useEffect( () => {
		if ( currentValue !== internalValue ) {
			setInternalValue( currentValue );
		}
	}, [ currentValue ] );

	const iconName = useMemo( () => {
		return internalValue ? 'font-awesome/heart' : 'font-awesome/heart-o';
	}, [ internalValue ] );

	const onClick = useCallback(
		async ( e ) => {
			e.stopPropagation();
			const newValue = ! internalValue;
			setInternalValue( newValue );
			if ( ! relatedFavoriteId ) {
				onAddToFavorites( type, id, newValue );
			} else {
				onAddToFavorites( type, [ id, relatedFavoriteId ], newValue );
			}
		},
		[ internalValue, onAddToFavorites, setInternalValue, relatedFavoriteId ]
	);

	return (
		<CanvasIcon
			onClick={ onClick }
			className="kubio-predefined-layouts__favorite-button"
			name={ iconName }
		/>
	);
} );

export { FavoriteComponent };
