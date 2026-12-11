import { STORE_KEY } from '@kubio/constants';
import { useDeepMemo } from '@kubio/core';
import { useEffectAsync } from '@kubio/core-hooks';
import { useSelect } from '@wordpress/data';
import { useEffect, useRef, useState } from '@wordpress/element';
import { addQueryArgs } from '@wordpress/url';
import { find, isEmpty } from 'lodash';
import isEqual from 'react-fast-compare';

// a shared empty list, so the entities useSelect returns a stable value when there is no query
const EMPTY_ENTITIES = [];

const useLoopContent = ( {
	currentQuery = {},
	useMainQuery = false,
	page = 1,
} ) => {
	const memoizedCurrentQuery = useDeepMemo( () => {
		return currentQuery;
	}, [ currentQuery ] );
	const [ query, setQuery ] = useState( memoizedCurrentQuery );
	// look for the main query params
	const urlPath = useSelect(
		( select ) =>
			select( STORE_KEY )?.getPage()?.path ||
			select( 'core/block-editor' )?.getSettings()?.siteUrl
	);
	useEffectAsync(
		async ( isMounted ) => {
			if ( ! useMainQuery || ! urlPath ) {
				return;
			}

			setQuery( {} );
			window
				.fetch( addQueryArgs( urlPath, { '__kubio-page-query': 1 } ) )
				.then( ( res ) => res.json() )
				.then( ( { data } ) => {
					if ( isMounted() && data ) {
						setQuery( {
							...data,
						} );
					}
				} )
				.catch( () => {
					setQuery( memoizedCurrentQuery );
				} );
		},
		[ useMainQuery, urlPath ]
	);

	useEffect( () => {
		if ( useMainQuery && urlPath ) {
			return;
		}

		if ( ! isEqual( query, memoizedCurrentQuery ) ) {
			setQuery( memoizedCurrentQuery );
		}
	}, [ useMainQuery, urlPath, memoizedCurrentQuery ] );

	const entitiesQuery = useDeepMemo( () => {
		if ( isEmpty( query ) ) {
			return {};
		}

		const mappedQuery = {
			offset: query.perPage
				? query.perPage * ( page - 1 ) + ( query.offset || 0 )
				: 0,
			categories: query.categoryIds || [],
			tags: query.tagIds || [],
			order: query.order,
			orderby: query.orderBy,
		};

		if ( query.perPage ) {
			mappedQuery.per_page = query.perPage;
		}
		if ( query.author ) {
			mappedQuery.author = query.author;
		}
		if ( query.search ) {
			mappedQuery.search = query.search;
		}
		if ( query.exclude?.length ) {
			mappedQuery.exclude = query.exclude;
		}
		// If sticky is not set, it will return all posts in the results.
		// If sticky is set to `only`, it will limit the results to sticky posts only.
		// If it is anything else, it will exclude sticky posts from results. For the record the value stored is `exclude`.
		if ( query.sticky ) {
			mappedQuery.sticky = query.sticky === 'only';
		}

		return {
			postType: query.postType,
			mappedQuery,
		};
	}, [ query ] );

	const { entities, isResolving, kind } = useSelect(
		( select ) => {
			if ( isEmpty( entitiesQuery ) ) {
				return {
					entities: EMPTY_ENTITIES,
					isResolving: false,
				};
			}

			const { postType, mappedQuery } = entitiesQuery;
			const {
				getEntityRecords,
				isResolving: isResolvingEntity,
				getEntitiesConfig,
			} = select( 'core' );

			return {
				entities: getEntityRecords( 'postType', postType, mappedQuery ),
				isResolving: isResolvingEntity( 'getEntityRecords', [
					'postType',
					postType,
					mappedQuery,
				] ),
				kind: find( getEntitiesConfig( 'postType' ), {
					name: postType,
				} ),
			};
		},
		[ page, entitiesQuery ]
	);

	const memoizedEntities = useDeepMemo( () => {
		return entities;
	}, [ entities ] );

	const [ isLoading, setIsLoading ] = useState( true );

	const entitiesChanged = useRef( false );

	//reset entityChange flag
	useEffect( () => {
		entitiesChanged.current = false;
	}, [ entitiesQuery ] );

	useEffect( () => {
		entitiesChanged.current = true;
		if ( ! memoizedEntities ) {
			setIsLoading( true );
			return;
		}

		if ( isLoading ) {
			setIsLoading( false );
		}
	}, [ memoizedEntities ] );

	useEffect( () => {
		//for main query
		if ( isEmpty( entitiesQuery ) && isLoading ) {
			setIsLoading( false );
			return;
		}
		if ( ! entitiesChanged.current ) {
			//sometimes we get the data immediatally if the entities changed instantly we dont show loading
			if ( ! isLoading ) {
				setIsLoading( true );
			}
		}
	}, [ entitiesQuery ] );

	useEffect( () => {
		if ( ! entitiesChanged.current ) {
			setIsLoading( isResolving );
		}
	}, [ entitiesQuery, isResolving ] );

	return {
		entities: memoizedEntities,
		isLoading,
		kind,
	};
};

export { useLoopContent };
