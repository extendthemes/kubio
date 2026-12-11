import { useActiveMedia } from '@kubio/core';
import { useGlobalSessionProp } from '@kubio/editor-data';
import { getBackendData } from '@kubio/utils';
import { Fragment, useEffect, useState } from '@wordpress/element';
import { useSelect } from '@wordpress/data';
import _ from 'lodash';
import { ErrorBoundary } from 'react-error-boundary';
import { SiteLeadsPreviewerFse } from './site-leads-previewer-fse';
import { SiteLeadsPreviewerNonFse } from './site-leads-previewer-non-fse';
import { useSiteLeadsFrontendWidgetRetriever } from './use-siteleads-frontend-widget-retriever';

export const CONTACTS_SIDEBAR_NAME = 'contact-settings';
// the contact settings are in the site settings panel
export const CONTACTS_SIDEBAR_NAMESPACE = 'site-settings';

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

	const isCurrentTemplateFSE = useSelect( ( select ) => {
		const { currentPageHasFSETemplate } = select( 'kubio/edit-site' );
		return currentPageHasFSETemplate();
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
		// eslint-disable-next-line no-restricted-syntax -- a random key that reloads the preview, not an id
		setRefreshKey( Math.random() );
	}, [
		refreshSiteLeadsPreview,
		isMobile,
		widgetIdCurrentPage,
		isMounted,
		isSiteLeadsActive,
	] );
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
