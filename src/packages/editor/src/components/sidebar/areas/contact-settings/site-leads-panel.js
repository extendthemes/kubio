import { BaseControl, Button, Notice, PanelBody } from '@wordpress/components';
import { __ } from '@wordpress/i18n';
import { ToggleEnableContactWidget } from './toggle-enable-contact-widget';
import _ from 'lodash';
import { useSelect } from '@wordpress/data';

import { SiteLeadsNotice } from './site-leads-notice';
import { useSiteleads } from '@kubio/controls';

const SiteLeadsPanel = () => {
	const recommendationSettings = useSelect( ( select ) => {
		const { getRecommendationSettings } =
			select( 'kubio/recommendations' ) || {};

		return getRecommendationSettings?.();
	}, [] );
	const siteLeadsInstallerData = useSiteleads();
	const siteLeadsData = recommendationSettings?.siteleads;

	const activeWidgetData = _.get( siteLeadsData, 'widgetCurrentPage' );
	const itemsList = _.get( siteLeadsData, 'itemsList', [] );
	const widgetId = activeWidgetData?.value;
	const widgetIsEnabledProp = activeWidgetData?.isEnabled;

	const isSiteLeadsActive = siteLeadsData?.pluginIsActive;

	return (
		<PanelBody
			title={ __( 'Contact information', 'kubio' ) }
			initialOpen={ true }
		>
			{ isSiteLeadsActive && activeWidgetData && (
				<ToggleEnableContactWidget
					widgetId={ widgetId }
					widgetIsEnabledProp={ widgetIsEnabledProp }
					itemsList={ itemsList }
					activeWidgetData={ activeWidgetData }
				/>
			) }
			<BaseControl>
				<SiteLeadsNotice
					widgetId={ widgetId }
					isSiteLeadsActive={ isSiteLeadsActive }
					siteLeadsData={ siteLeadsData }
					activeWidgetData={ activeWidgetData }
					siteLeadsInstallerData={ siteLeadsInstallerData }
				/>
			</BaseControl>
		</PanelBody>
	);
};

export { SiteLeadsPanel };
