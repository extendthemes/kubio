import { useDispatch, useSelect } from '@wordpress/data';
import {
	createContext,
	memo,
	useCallback,
	useContext,
	useEffect,
	useMemo,
	useRef,
	useState,
} from '@wordpress/element';
import _ from 'lodash';

const FavoritesDataContext = createContext( {
	favoritesDataByType: {},
	onAddToFavorites: _.noop,
} );

const favoritesPostType = 'kubio_favorites';
let entityCreated = false;
const FavoritesDataWrapper = memo( ( { children } ) => {
	const [ favoritesLocalDataByType, setFavoritesLocalDataByType ] = useState(
		{}
	);

	const { favoritesEntities } = useSelect( ( select ) => {
		const { getEntityRecords, getEditedEntityRecord } = select( 'core' );
		const query = {
			per_page: -1,
		};
		const entityRecords =
			getEntityRecords( 'postType', favoritesPostType, query ) || [];
		const edits = entityRecords.map( ( entityRecord ) => {
			return getEditedEntityRecord(
				'postType',
				favoritesPostType,
				entityRecord.id
			);
		} );
		return {
			favoritesEntities: edits,
		};
	}, [] );

	const { saveEntityRecord, editEntityRecord } = useDispatch( 'core' );

	const isPendingRef = useRef( false );
	const favoritesEntity = useMemo( () => {
		const entity = _.get( favoritesEntities, '0' );
		return entity;
	}, [ favoritesEntities ] );

	const favoritesEntityDataByType = useMemo( () => {
		try {
			const content = _.get( favoritesEntity, 'content', '{}' );
			return JSON.parse( content );
		} catch ( e ) {
			return {};
		}
	}, [ favoritesEntity ] );

	useEffect( () => {
		if (
			_.isEmpty( favoritesLocalDataByType ) &&
			! _.isEqual( favoritesEntityDataByType, favoritesLocalDataByType )
		) {
			setFavoritesLocalDataByType( favoritesEntityDataByType );
		}
	}, [ favoritesEntityDataByType ] );

	const onNewFavoriteObj = useCallback( async () => {
		const newRecordData = {
			title: 'Favorites data',
			status: 'publish',
			content: JSON.stringify( {} ),
		};
		const newRecordObject = await saveEntityRecord(
			'postType',
			favoritesPostType,
			newRecordData
		);

		return newRecordObject;
	}, [ saveEntityRecord ] );

	const onAddToFavorites = useCallback(
		async ( type, ids, value ) => {
			const newContent = _.cloneDeep( favoritesLocalDataByType );
			if ( ! Array.isArray( ids ) ) {
				ids = [ ids ];
			}
			ids.forEach( ( id ) => {
				if ( _.get( newContent, type, false ) === false ) {
					_.set( newContent, type, {} );
				}
				if ( value ) {
					_.set( newContent, `${ type }.${ id }`, true );
				} else {
					_.unset( newContent, `${ type }.${ id }` );
				}
			} );
			setFavoritesLocalDataByType( newContent );

			if ( isPendingRef.current ) {
				return;
			}
			isPendingRef.current = true;
			let entity = favoritesEntity;
			//if we don't have an entity we create one. But just once
			if ( _.isEmpty( entity ) && ! entityCreated ) {
				entityCreated = true;
				entity = await onNewFavoriteObj();
			}
			if ( ! entity?.id ) {
				isPendingRef.current = false;
				return;
			}

			const newContentAsString = JSON.stringify( newContent );
			const record = {
				content: newContentAsString,
			};

			editEntityRecord(
				'postType',
				favoritesPostType,
				entity?.id,
				record
			);

			isPendingRef.current = false;
		},
		[
			onNewFavoriteObj,
			isPendingRef,
			favoritesEntity,
			favoritesLocalDataByType,
		]
	);

	const contextValue = useMemo( () => {
		return {
			favoritesDataByType: favoritesLocalDataByType,
			onAddToFavorites,
		};
	}, [ favoritesLocalDataByType ] );

	return (
		<FavoritesDataContext.Provider value={ contextValue }>
			{ children }
		</FavoritesDataContext.Provider>
	);
} );

const useFavoritesData = () => {
	return useContext( FavoritesDataContext );
};

export { FavoritesDataWrapper, useFavoritesData };
