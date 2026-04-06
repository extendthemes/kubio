import _ from 'lodash';
import { useEffect, useRef } from '@wordpress/element';
import { useSelect, useDispatch } from '@wordpress/data';

const savedResults = {};
const useSiteLeadsFrontendWidgetRetriever = () => {
	const recommendationSettings = useSelect( ( select ) => {
		const { getRecommendationSettings } =
			select( 'kubio/recommendations' ) || {};

		return getRecommendationSettings?.();
	}, [] );

	const siteLeadsData = recommendationSettings?.siteleads;
	const isSiteLeadsActive = siteLeadsData?.pluginIsActive;
	const siteLeadsWidgetsList = siteLeadsData?.itemsList || [];
	const siteLeadsHasWidgets = siteLeadsWidgetsList.length > 0;
	const { postId, postType, currentPagePath } = useSelect( ( select ) => {
		const { getPage = _.noop } = select( 'kubio/edit-site' ) || {};

		const page = getPage?.();
		const context = page?.context;
		const currentPagePath = page?.path;
		const postId = context?.postId;
		const postType = context?.postType;

		return { postId, postType, currentPagePath };
	}, [] );

	const requestIsPendingRef = useRef( false );
	const { updateRecommendationSettings = _.noop } =
		useDispatch( 'kubio/recommendations' ) || {};
	const storeWidgetIdForCurrentPage = ( widgetId ) => {
		if ( ! widgetId ) {
			return;
		}
		const widgetsList = _.get( siteLeadsData, 'itemsList', [] );
		const widgetCurrentPage = widgetsList.find(
			( widget ) => widget.value === widgetId && widgetId
		);
		const recommendationChanges = {
			siteleads: {
				widgetCurrentPage,
			},
		};
		updateRecommendationSettings?.( recommendationChanges );
	};
	const tryToGuessTheActiveWidgetId = () => {
		const widgetList = Array.isArray( siteLeadsWidgetsList )
			? siteLeadsWidgetsList
			: [];

		//for now only handle the case where only one is visible the rest is ignored
		if ( widgetList?.length === 1 ) {
			const activeWidgetId = siteLeadsWidgetsList?.[ 0 ]?.value;
			if ( activeWidgetId ) {
				storeWidgetIdForCurrentPage( activeWidgetId );
			}
		}
	};
	const retrieveAndStoreCurrentPageWidgetId = async () => {
		if ( requestIsPendingRef.current || ! currentPagePath ) {
			return;
		}

		requestIsPendingRef.current = true;

		try {
			const res = await fetch( currentPagePath );
			const html = await res.text();

			const match = html.match(
				/data-siteleads-widget-placeholders="(widget-\d+)"/
			);

			const widgetId = match ? match?.[ 1 ] : null;
			if ( widgetId ) {
				storeWidgetIdForCurrentPage( widgetId );
			} else {
				tryToGuessTheActiveWidgetId();
			}
		} catch ( e ) {
			console.error( e );
		}
		requestIsPendingRef.current = true;
	};

	const getSavedResultsKey = () => {
		return `${ postType }_${ postId }`;
	};
	const getWidgetIdRetrievedForCurrentPage = () => {
		if ( ! postId || ! postType ) {
			return false;
		}
		const key = getSavedResultsKey( {
			postId,
			postType,
		} );
		return savedResults[ key ];
	};

	useEffect( () => {
		if (
			! postType ||
			! postId ||
			! isSiteLeadsActive ||
			! siteLeadsHasWidgets
		) {
			return;
		}
		const allowedPostTypes = [ 'page', 'post' ];
		if ( ! allowedPostTypes.includes( postType ) ) {
			return;
		}
		const storedWidgetId = getWidgetIdRetrievedForCurrentPage( {
			postId,
			postType,
		} );
		if ( storedWidgetId ) {
			storeWidgetIdForCurrentPage( storedWidgetId );
			return;
		}
		retrieveAndStoreCurrentPageWidgetId();
	}, [ postType, postId, isSiteLeadsActive, siteLeadsHasWidgets ] );
};

export { useSiteLeadsFrontendWidgetRetriever };
