import { getBackendData, sleep } from '@kubio/utils';
import {
	useEffect,
	useMemo,
	useRef,
	useState,
	Fragment,
} from '@wordpress/element';
import classnames from 'classnames';
import _ from 'lodash';
import {
	useGlobalSessionProp,
	useSetGlobalSessionProp,
} from '@kubio/editor-data';
import { useDispatch } from '@wordpress/data';
import { useSelect } from '@wordpress/data';
import generateShortID from 'shortid';
import { ErrorBoundary } from 'react-error-boundary';
import { useActiveMedia } from '@kubio/core';
import { STORE_KEY } from '@kubio/constants';
import { useSiteLeadsFrontendWidgetRetriever } from './use-siteleads-frontend-widget-retriever';
import { SiteLeadsPreviewerNonFse } from './site-leads-previewer-non-fse';
import { SiteLeadsPreviewerFse } from './site-leads-previewer-fse';

const pluginUrlString = 'siteleads';
const pluginIdString = 'siteleads';
const SiteLeadsPreviewer = () => {
	return (
		<ErrorBoundary
			FallbackComponent={ Fragment }
			onReset={ _.noop }
			onError={ _.noop }
		>
			<SiteLeadsPreviewer_ />
		</ErrorBoundary>
	);
};
const SiteLeadsPreviewer_ = () => {
	const [ refreshKey, setRefreshKey ] = useState();
	const [ isMounted, setIsMounted ] = useState( false );
	const [ refreshSiteLeadsPreview ] = useGlobalSessionProp(
		'refreshSiteLeadsPreview'
	);

	const allowSiteLeadsRecommendations = getBackendData(
		'allowSiteLeadsRecommendations'
	);
	const recommendationSettings = useSelect( ( select ) => {
		const { getRecommendationSettings } =
			select( 'kubio/recommendations' ) || {};

		return getRecommendationSettings?.();
	}, [] );

	const { isCurrentTemplateFSE } = useSelect( ( select ) => {
		const { currentPageHasFSETemplate } = select( 'kubio/edit-site' );

		const isCurrentTemplateFSE = currentPageHasFSETemplate();

		return {
			isCurrentTemplateFSE,
		};
	}, [] );
	const activeMedia = useActiveMedia();
	useSiteLeadsFrontendWidgetRetriever();
	const siteLeadsData = recommendationSettings?.siteleads;
	const isSiteLeadsActive = siteLeadsData?.pluginIsActive;

	const widgetCurrentPage = _.get( siteLeadsData, 'widgetCurrentPage' );
	const widgetIdCurrentPage = _.get( widgetCurrentPage, 'value' );

	const widgetCurrentPageIsEnabled = _.get( widgetCurrentPage, 'isEnabled' );
	const isDesktop = activeMedia === 'desktop';
	const isMobile = activeMedia === 'mobile';
	useEffect( () => {
		if ( ! isMounted || ! isSiteLeadsActive ) {
			return;
		}
		setRefreshKey( Math.random() );
	}, [ refreshSiteLeadsPreview, isMobile, widgetIdCurrentPage ] );
	useEffect( () => {
		setIsMounted( true );
	}, [] );

	if (
		! isSiteLeadsActive ||
		! widgetCurrentPage ||
		! widgetCurrentPageIsEnabled ||
		! allowSiteLeadsRecommendations ||
		! isDesktop
	) {
		return <></>;
	}

	if ( ! isCurrentTemplateFSE ) {
		return (
			<SiteLeadsPreviewerNonFse
				widgetCurrentPage={ widgetCurrentPage }
				widgetIdCurrentPage={ widgetIdCurrentPage }
				siteLeadsData={ siteLeadsData }
			/>
		);
	}

	return (
		<SiteLeadsPreviewerFse
			key={ refreshKey }
			widgetCurrentPage={ widgetCurrentPage }
			widgetIdCurrentPage={ widgetIdCurrentPage }
			siteLeadsData={ siteLeadsData }
			activeMedia={ activeMedia }
		/>
	);
};

export { SiteLeadsPreviewer };
