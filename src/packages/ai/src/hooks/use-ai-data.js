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
	useRef,
} from '@wordpress/element';
import { cloneDeep, get, noop, set } from 'lodash';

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
		frontPageEntity,
		blogPageEntity,
		otherPages,
	} = useSelect( ( select ) => {
		const { getCurrentPostType, getCurrentPostId, getIsFrontPage } =
			select( STORE_KEY );

		const { getEntityRecord, getEntityRecords } = select( coreStore );

		const { page_for_posts: blogPageId, page_on_front: frontPageId } =
			getEntityRecord( 'root', 'site' ) || {};
		const record = getEntityRecord(
			'postType',
			getCurrentPostType(),
			getCurrentPostId()
		);

		const frontPage = frontPageId
			? getEntityRecord( 'postType', 'page', frontPageId )
			: null;

		const blogPage = blogPageId
			? getEntityRecord( 'postType', 'page', blogPageId )
			: null;

		const inners = (
			getEntityRecords( 'postType', 'page', {
				per_page: -1,
				exclude: [ blogPageId, frontPageId, getCurrentPostId() ].filter(
					Boolean
				),
			} ) || []
		).map( ( page ) => ( {
			id: page.id,
			title: page.title.rendered,
		} ) );

		return {
			recordFallback: record,
			pageContextFallback: get(
				record,
				[ 'kubio_ai_page_context' ],
				EMPTY_OBJECT
			),
			isFrontPage: getIsFrontPage(),
			frontPageEntity: frontPage,
			blogPageEntity: blogPage,
			otherPages: inners,
		};
	}, [] );

	const generalDataFallback = getBackendData( 'aiSettings' );
	const stateRef = useRef();
	const getAIDataInRealTime = useCallback( () => {
		return stateRef.current;
	}, [] );
	const onResetAiData = useCallback( () => {
		setLocalData( EMPTY_OBJECT );
	}, [] );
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

		return {
			siteContext: {
				...siteContext,
				business_name: siteContext?.business_name ?? businessName,
				otherPages,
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
