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
	siteLeadsData,
	activeWidgetData,
	siteLeadsInstallerData,
} ) => {
	const {
		itemsList = [],
		isInstallingPlugin,
		isFetchingPluginData,
		inited,
		fetchItemsList,
		pluginIsInstalled,
		pluginSlug,
		pluginIsActive,
		onInstallAndInitIfNeededAndFetchItems,
	} = siteLeadsInstallerData || {};

	const showInfoNotice = isInstallingPlugin || isFetchingPluginData;

	const siteLeadsTitleText = (
		<span className="kubio-siteleads-integration-button__title__siteleads-text">
			SiteLeads
		</span>
	);
	const noticeTitle = useMemo( () => {
		if ( pluginIsActive ) {
			return (
				<>
					{ __(
						'Contact channels & settings can be found inside',
						'kubio'
					) }
					&nbsp;
					{ siteLeadsTitleText }
				</>
			);
		}
		if ( pluginIsInstalled ) {
			return (
				<>
					{ __( 'Activate the', 'kubio' ) }
					&nbsp;
					{ siteLeadsTitleText }
					&nbsp;
					{ __(
						'plugin to get contact channels & AI assistants',
						'kubio'
					) }
				</>
			);
		}
		return (
			<>
				{ __( 'Install the', 'kubio' ) }
				&nbsp;
				{ siteLeadsTitleText }
				&nbsp;
				{ __(
					'plugin to get contact channels & AI assistants',
					'kubio'
				) }
			</>
		);
	}, [ pluginIsActive, pluginIsInstalled ] );
	return (
		<div
			className={ classnames(
				'kubio-siteleads-integration-button__container'
			) }
		>
			<div className="kubio-siteleads-integration-button__title">
				{ noticeTitle }
			</div>
			<div className="kubio-siteleads-integration-button__icon">
				<SiteLeasNoticeIcon />
			</div>
			<div className="kubio-siteleads-integration-button__description">
				<span className="kubio-siteleads-integration-button__description_1">
					{ __(
						'SiteLeads adds popular contact channels to your site',
						'kubio'
					) }
				</span>
				&nbsp;
				<span className="kubio-siteleads-integration-button__description_2">
					{ __(
						'Whatsapp, Messenger, Phone, Email, AI Assistant, etc.',
						'kubio'
					) }
				</span>
				&nbsp;
				<span className="kubio-siteleads-integration-button__description_1">
					{ __(
						'Visitors can easily reach you and you never miss a lead.',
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
