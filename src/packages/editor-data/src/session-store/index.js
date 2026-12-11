import {
	EMPTY_ARRAY,
	GLOBAL_SESSION_ID,
	SESSION_STORE_KEY,
	STORE_KEY,
} from '@kubio/constants';
import { useEffectAsync } from '@kubio/core-hooks';
import { createHigherOrderComponent } from '@wordpress/compose';
import { registerStore, useRegistry, useSelect } from '@wordpress/data';
import {
	useCallback,
	useEffect,
	useMemo,
	useRef,
	useState,
	useSyncExternalStore,
} from '@wordpress/element';
import { __ } from '@wordpress/i18n';
import { addQueryArgs } from '@wordpress/url';
import { get, isArray, isFunction, noop } from 'lodash';
import isEqual from 'react-fast-compare';

const defaultState = {};

const store = registerStore( SESSION_STORE_KEY, {
	reducer: ( state = defaultState, { type, clientId, prop, value } ) => {
		switch ( type ) {
			case 'SET_PROP':
				return {
					...state,
					[ clientId ]: {
						...state[ clientId ],
						[ prop ]: value,
					},
				};
		}
	},
	actions: {
		setProp( clientId, prop, value ) {
			return {
				type: 'SET_PROP',
				clientId,
				prop,
				value,
			};
		},
	},
	selectors: {
		getProp: ( state, clientId, prop, fallback ) => {
			if ( ! clientId ) {
				return fallback;
			}

			return get( state, `${ clientId }.${ prop }`, fallback );
		},
	},
} );

const { subscribe } = store;

const useSessionProp = ( clientId, prop, fallback = null ) => {
	const registry = useRegistry();

	const value = useSyncExternalStore(
		subscribe,
		() => {
			return registry
				.select( SESSION_STORE_KEY )
				.getProp( clientId, prop, fallback );
		},
		[ clientId, fallback, prop ]
	);

	const setValue = useCallback(
		( nextValue ) => {
			const currentValue = registry
				.select( SESSION_STORE_KEY )
				.getProp( clientId, prop, fallback );

			if ( isFunction( nextValue ) ) {
				nextValue = nextValue( currentValue );
			}

			if ( ! isEqual( currentValue, nextValue ) ) {
				const { setProp: setSessionProp } =
					registry.dispatch( SESSION_STORE_KEY );
				setSessionProp( clientId, prop, nextValue );
			}
		},
		[ clientId, fallback, prop, registry ]
	);

	return [ value, setValue ];
};

// only the setter: no subscription to the value ( every block sets the blocks owner document: subscribed, all of them
// rendered again when the first one set it )
const useSetGlobalSessionProp = ( prop ) => {
	const registry = useRegistry();

	return useCallback(
		( nextValue ) => {
			const currentValue = registry
				.select( SESSION_STORE_KEY )
				.getProp( GLOBAL_SESSION_ID, prop, null );

			if ( isFunction( nextValue ) ) {
				nextValue = nextValue( currentValue );
			}

			if ( ! isEqual( currentValue, nextValue ) ) {
				registry
					.dispatch( SESSION_STORE_KEY )
					.setProp( GLOBAL_SESSION_ID, prop, nextValue );
			}
		},
		[ prop, registry ]
	);
};

const useGetGlobalSessionProp = ( prop, fallback = null ) => {
	const [ value ] = useSessionProp( GLOBAL_SESSION_ID, prop, fallback );
	return value;
};

const useGlobalSessionProp = ( prop, fallback = null ) => {
	return useSessionProp( GLOBAL_SESSION_ID, prop, fallback );
};

/**
 *
 * @return {HTMLDocument} Document - current document
 */
const useBlocksOwnerDocument = () => {
	const blocksOwnerDocument = useGetGlobalSessionProp(
		'blocksOwnerDocument',
		window.document
	);

	return blocksOwnerDocument;
};

const useEditorIsLoadedChanged = ( action = noop ) => {
	const isReady = useGetGlobalSessionProp( 'ready', false );
	const [ current, setCurrent ] = useState( null );

	const actionRef = useRef( action );
	actionRef.current = action;

	useEffect( () => {
		if ( current === null || isReady !== current ) {
			setCurrent( current );
			return actionRef.current( isReady );
		}
	}, [ current, isReady ] );
};

const useOwnerDocumentChanged = ( action = noop ) => {
	const ownerDocument = useBlocksOwnerDocument();
	const currentDoc = useRef( null );

	const actionRef = useRef( action );
	actionRef.current = action;

	useEffect( () => {
		if (
			! currentDoc.current ||
			! ownerDocument.isSameNode( currentDoc.current )
		) {
			currentDoc.current = ownerDocument;
			return actionRef.current( ownerDocument );
		}
	}, [ ownerDocument ] );
};

const withBlocksOwnerDocument = () =>
	createHigherOrderComponent(
		( WrappedComponent ) => ( ownProps ) => {
			const ownerDocument = useBlocksOwnerDocument();
			return (
				<WrappedComponent
					{ ...ownProps }
					ownerDocument={ ownerDocument }
				/>
			);
		},
		'withBlocksOwnerDocument'
	);

const useCurrentPageBodyClasses = () => {
	const currentPagePath = useSelect(
		( select ) => select( STORE_KEY ).getPage()?.path,
		[]
	);

	const [ pagesClasses, setPagesClasses ] = useGlobalSessionProp(
		'pagesClasses',
		{}
	);

	const isEditorReady = useGetGlobalSessionProp( 'ready', false );

	useEffect( () => {
		if (
			! isEditorReady ||
			! currentPagePath ||
			pagesClasses?.[ currentPagePath ]
		) {
			return;
		}

		setPagesClasses( {
			...pagesClasses,
			[ currentPagePath ]: EMPTY_ARRAY,
		} );

		window
			.fetch(
				addQueryArgs( currentPagePath, { '__kubio-body-class': 1 } )
			)
			.then( ( res ) => res.json() )
			.then( ( result ) => {
				if ( isArray( result?.data?.bodyClass ) ) {
					setPagesClasses( {
						...pagesClasses,
						[ currentPagePath ]: result?.data?.bodyClass,
					} );
				}
			} );
	}, [ isEditorReady, currentPagePath, setPagesClasses, pagesClasses ] );

	const classes = useMemo(
		() => pagesClasses?.[ currentPagePath ] || EMPTY_ARRAY,
		[ pagesClasses, currentPagePath ]
	);

	return classes;
};

const useSetPageTitle = () => {
	const [ pagesTitles, setPagesTitles ] = useGlobalSessionProp(
		'pagesTitles',
		{}
	);
	return ( id, title ) =>
		setPagesTitles( {
			...pagesTitles,
			[ id ]: {
				title,
				isLoading: false,
			},
		} );
};

const useCurrentPageTitle = (
	placeholder = {
		type: 'placeholder',
		title: __( 'Page title placeholder', 'kubio' ),
	}
) => {
	const currentPagePath = useSelect(
		( select ) => select( STORE_KEY )?.getPage()?.path,
		[]
	);

	const [ pagesTitles, setPagesTitles ] = useGlobalSessionProp(
		'pagesTitles',
		{}
	);

	const isEditorReady = useGetGlobalSessionProp( 'ready', false );

	useEffectAsync( async () => {
		if (
			! isEditorReady ||
			! currentPagePath ||
			pagesTitles?.[ currentPagePath ] ||
			pagesTitles[ currentPagePath ]?.isLoading
		) {
			return;
		}

		setPagesTitles( {
			...pagesTitles,
			[ currentPagePath ]: {
				isLoading: true,
			},
		} );

		window
			.fetch(
				addQueryArgs( currentPagePath, { '__kubio-page-title': 1 } )
			)
			.then( ( res ) => res.json() )
			.then( ( response ) => {
				if ( response.data ) {
					setPagesTitles( {
						...pagesTitles,
						[ currentPagePath ]: {
							...response.data,
							isLoading: false,
						},
					} );
				}
			} );
	}, [ isEditorReady, currentPagePath, pagesTitles, setPagesTitles ] );

	const pageTitle = useMemo( () => {
		const title = pagesTitles?.[ currentPagePath ];

		if ( ! title || title.isLoading ) {
			return placeholder;
		}

		return title;
	}, [ pagesTitles, currentPagePath, placeholder ] );

	return pageTitle ?? __( 'Page', 'kubio' );
};

export {
	GLOBAL_SESSION_ID,
	SESSION_STORE_KEY,
	useBlocksOwnerDocument,
	useCurrentPageBodyClasses,
	useCurrentPageTitle,
	useEditorIsLoadedChanged,
	useGetGlobalSessionProp,
	useGlobalSessionProp,
	useOwnerDocumentChanged,
	useSessionProp,
	useSetGlobalSessionProp,
	useSetPageTitle,
	withBlocksOwnerDocument,
};
