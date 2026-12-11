import { STORE_KEY } from '@kubio/constants';
import { useDeepMemo, usePageTitle } from '@kubio/core';
import {
	useGetGlobalSessionProp,
	useGlobalSessionProp,
} from '@kubio/editor-data';
import { useSiteLogoImages } from '@kubio/global-data';
import { getBackendData, kubioCloneDeep } from '@kubio/utils';
import { store as coreStore } from '@wordpress/core-data';
import { useDispatch, useSelect } from '@wordpress/data';
import {
	createContext,
	useCallback,
	useContext,
	useMemo,
	useRef,
} from '@wordpress/element';
import { get, noop, set, uniq } from 'lodash';

export const useIsAIConnected = () => {
	const [ isConnected, setIsConnected ] = useGlobalSessionProp(
		'isAIConnected',
		getBackendData( 'aiIsConnected', false )
	);

	return [ isConnected, setIsConnected ];
};

export const useAIServiceInfo = () => {
	const aiInfo = useSelect( ( select ) => select( STORE_KEY ).getAIInfo() );
	const { updateAIInfo } = useDispatch( STORE_KEY );

	return [ aiInfo, updateAIInfo ];
};

const EMPTY_OBJECT = Object.freeze( {} );
const EMPTY_ARRAY = Object.freeze( [] );

// only the id and the title of the other pages ( the AI prompts list them ); the default edit context would bring the
// whole content of every page, rendered on the server
const OTHER_PAGES_QUERY = Object.freeze( {
	per_page: -1,
	_fields: 'id,title',
} );
const toPageEntity = ( id, pages ) => {
	if ( ! id ) {
		return null;
	}
	const title = pages.find( ( page ) => page.id === Number( id ) )?.title;
	return {
		id,
		title: { raw: title?.raw ?? '', rendered: title?.rendered ?? '' },
	};
};

const aiDataContext = createContext( [ EMPTY_OBJECT, noop ] );
export const useAIData = () => {
	return useContext( aiDataContext );
};

export const AIDataProvider = ( { children } ) => {
	const [ localData, setLocalData ] = useGlobalSessionProp(
		'aiGeneratorData',
		EMPTY_OBJECT
	);

	const isEditorReady = useGetGlobalSessionProp( 'ready', false );

	const { title: businessName } = useSiteLogoImages();

	const pageTitleFallback = usePageTitle();
	const [ isAIConnected ] = useIsAIConnected();

	useAIServiceInfo();

	const {
		recordFallback,
		isFrontPage,
		pageContextFallback,
		currentPostId,
		frontPageId,
		blogPageId,
		allPages,
	} = useSelect( ( select ) => {
		const { getCurrentPostType, getCurrentPostId, getIsFrontPage } =
			select( STORE_KEY );

		const { getEntityRecord, getEntityRecords } = select( coreStore );

		const site = getEntityRecord( 'root', 'site' );
		const record = getEntityRecord(
			'postType',
			getCurrentPostType(),
			getCurrentPostId()
		);

		return {
			recordFallback: record,
			pageContextFallback: get(
				record,
				[ 'kubio_ai_page_context' ],
				EMPTY_OBJECT
			),
			isFrontPage: getIsFrontPage(),
			currentPostId: getCurrentPostId(),
			frontPageId: site?.page_on_front || null,
			blogPageId: site?.page_for_posts || null,
			allPages:
				getEntityRecords( 'postType', 'page', OTHER_PAGES_QUERY ) ||
				EMPTY_ARRAY,
		};
	}, [] );

	// the front and blog pages: the id ( the blog structure saves its categories and inner pages under the blog page )
	// and the title ( the menu labels ), from the pages query, not full records. A copy: the blog generation writes
	// the new title on it ( createSiteStructureAndUpdateMenuForBlog ), it must not change the store's record
	const frontPageEntity = useMemo(
		() => toPageEntity( frontPageId, allPages ),
		[ frontPageId, allPages ]
	);
	const blogPageEntity = useMemo(
		() => toPageEntity( blogPageId, allPages ),
		[ blogPageId, allPages ]
	);

	// filtered here, not in the query: the current post id is set after the first render, a query with it in `exclude`
	// would be fetched twice
	const otherPages = useMemo( () => {
		// the post id from the url can be a string
		const excluded = uniq(
			[ blogPageId, frontPageId, currentPostId ]
				.filter( Boolean )
				.map( Number )
		);
		return allPages.filter( ( page ) => ! excluded.includes( page.id ) );
	}, [ allPages, blogPageId, frontPageId, currentPostId ] );

	const generalDataFallback = getBackendData( 'aiSettings' );
	const stateRef = useRef();

	const getAIDataInRealTime = useCallback( () => {
		return stateRef.current;
	}, [] );

	const onResetAiData = useCallback( () => {
		setLocalData( EMPTY_OBJECT );
	}, [ setLocalData ] );

	const state = useDeepMemo( () => {
		let {
			siteContext = null,
			pageContext = null,
			pageTitle = null,
			isRegenerate = false,
			record = null,
		} = localData || {};

		siteContext = siteContext || generalDataFallback;

		pageContext = pageContext || pageContextFallback;
		pageTitle = pageTitle || pageTitleFallback;

		record = record || recordFallback;

		const isMultiPage = siteContext.structure_type
			? siteContext.structure_type === 'multi-page'
			: true;

		const otherPagesMapped = ( otherPages || [] ).map( ( page ) => ( {
			id: page.id,
			title: page.title?.rendered || '',
		} ) );

		return {
			siteContext: {
				...siteContext,
				business_name: siteContext?.business_name ?? businessName,
				otherPages: otherPagesMapped,
				isMultiPage,
			},
			pageContext: ! isEditorReady
				? {}
				: {
						...pageContext,
						title: pageTitle,
						isFrontPage,
				  },
			isFrontPage,
			isRegenerate,
			record,
			pageTitle,
			isMultiPage,
			isAIConnected,
			frontPageEntity,
			blogPageEntity,
			getAIDataInRealTime,
			onResetAiData,
		};
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [
		generalDataFallback,
		pageContextFallback,
		pageTitleFallback,
		recordFallback?.id,
		localData,
		businessName,
		isFrontPage,
		otherPages,
		isAIConnected,
		frontPageEntity,
		blogPageEntity,
	] );
	stateRef.current = state;

	const setData = useCallback(
		( updates, path = null ) => {
			setLocalData( ( prevData ) => {
				const next = kubioCloneDeep( updates );

				if ( path ) {
					const newValue = set(
						kubioCloneDeep( prevData ),
						path,
						next
					);
					stateRef.current = newValue;
					return newValue;
				}
				stateRef.current = prevData;
				return next;
			} );
		},
		[ setLocalData ]
	);

	return (
		<aiDataContext.Provider value={ [ state, setData ] }>
			{ children }
		</aiDataContext.Provider>
	);
};
