import { SiteLeasNoticeIcon } from './site-leas-notice-icon';
import { InstallActivateButton } from './install-activate-button';
import { ManageWidgetButton } from './manage-widget-button';
import { useMemo } from '@wordpress/element';
import {
	RecommendationsControlsGenericLoader,
	RecommendationsControlInstallingLoader,
} from '@kubio/controls';
import { __ } from '@wordpress/i18n';
import classnames from 'classnames';

const SiteLeadsNotice = ( {
	widgetId,
	isSiteLeadsActive,
	siteLeadsInstallerData,
} ) => {
	const {
		isInstallingPlugin,
		isFetchingPluginData,
		pluginIsInstalled,
		pluginSlug,
		pluginIsActive,
	} = siteLeadsInstallerData || {};

	const showInfoNotice = isInstallingPlugin || isFetchingPluginData;

	const noticeTitle = useMemo( () => {
		if ( pluginIsActive ) {
			return __(
				'Contact channels & settings can be found inside',
				'kubio'
			);
		}
		if ( pluginIsInstalled ) {
			return __(
				'For more contact channels & settings, please activate',
				'kubio'
			);
		}

		return __(
			'For more contact channels & settings, please install',
			'kubio'
		);
	}, [ pluginIsActive, pluginIsInstalled ] );
	return (
		<div
			className={ classnames(
				'kubio-siteleads-integration-button__container'
			) }
		>
			<div className="kubio-siteleads-integration-button__title">
				<span>{ noticeTitle }</span>
				&nbsp;
				<span>SiteLeads</span>
			</div>
			<div className="kubio-siteleads-integration-button__icon">
				<SiteLeasNoticeIcon />
			</div>
			<div className="kubio-siteleads-integration-button__description">
				<span className="kubio-siteleads-integration-button__description_1">
					{ __(
						'SiteLeads is a plugin that helps you get more leads from your website by adding multiple contact channels for your visitors:',
						'kubio'
					) }
				</span>
				&nbsp;
				<span className="kubio-siteleads-integration-button__description_2">
					{ __(
						'Whatsapp, Messenger, Telegram, Email, AI Assistant, etc',
						'kubio'
					) }
				</span>
			</div>

			{ ! isSiteLeadsActive && (
				<>
					<InstallActivateButton
						siteLeadsInstallerData={ siteLeadsInstallerData }
					/>
				</>
			) }

			{ isSiteLeadsActive && (
				<ManageWidgetButton widgetId={ widgetId } />
			) }

			{ showInfoNotice && (
				<div className="kubio-siteleads-integration-button__notice kubio-siteleads-integration-button__notice--info">
					{ isInstallingPlugin && (
						<RecommendationsControlInstallingLoader
							pluginSlug={ pluginSlug }
						/>
					) }
					{ ! isInstallingPlugin && isFetchingPluginData && (
						<RecommendationsControlsGenericLoader />
					) }
				</div>
			) }
		</div>
	);
};

export { SiteLeadsNotice };
