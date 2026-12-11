import { __ } from '@wordpress/i18n';
import classNames from 'classnames';
import {
	NestedSidebar,
	NestedSidebarGroup,
	NestedSidebarLink,
	NestedSidebarRoot,
	ROOT_SIDEBAR,
} from '../../nested-sidebar';
import { AISettingsLink } from './panel-sidebars/ai-settings-link';
import { AISettingsPanel } from './panel-sidebars/ai-settings';
import {
	EditorCanvasSettings,
	EditorGeneralSettings,
	EditorInternalTools,
} from './panel-sidebars/editor-settings';
import { NestedSidebarMenus } from './panel-sidebars/menu/nested-sidebar-menus';
import { NestedSidebarMenusList } from './panel-sidebars/menu/nested-sidebar-menus-list';
import { SiteIdentityPanel } from './panel-sidebars/site-identity';
import { AdditionalCSSPanel } from './panel-sidebars/additional-css';
import { MultilanguagePanel } from './panel-sidebars/multilanguage';
import { getBackendData, getShowInternalFeatures } from '@kubio/utils';
import { STORE_KEY } from '../../../store/constants';
import { useSelect } from '@wordpress/data';
import { SiteLeadsPanel } from '../navigation-structure/contact-settings/site-leads-panel';

const CallIcon = () => {
	return (
		<svg fill="none" viewBox="0 0 39 39" xmlns="http://www.w3.org/2000/svg">
			<circle
				className="color-element"
				cx="19.439"
				cy="19.439"
				r="19.439"
				fill="var(--sl-channels-background, currentColor)"
			></circle>
			<path
				d="M28.465 23.99c-1.641-.15-3.133-.597-4.625-1.194-.746-.298-1.64 0-1.939.746l-1.044 1.79c-3.133-1.64-5.669-4.326-7.31-7.31l1.94-1.044c.745-.298 1.044-1.193.745-1.94-.596-1.49-1.044-3.132-1.193-4.624 0-.746-.746-1.342-1.492-1.342h-3.73c-.447 0-.745.298-.745.746 0 2.983.596 5.967 1.94 8.652 1.938 4.177 5.37 7.459 9.397 9.398 2.685 1.343 5.669 1.94 8.652 1.94.448 0 .746-.3.746-.747v-3.58c0-.895-.596-1.492-1.342-1.492z"
				fill="var(--sl-channels-icon-color, #FFF)"
			></path>
		</svg>
	);
};

export const NavigationSiteSettingsPanel = ( { name } ) => {
	const hasTranslator = getBackendData( 'multilanguage.hasTranslator' );

	const additionalSidebars = useSelect(
		( select ) =>
			select( STORE_KEY ).getAdditionalNestedSidebars( 'site-settings' ),
		[]
	);
	// the screens the integrations add: in the Site group with `group: 'site'` ( after Menus ), in Advanced otherwise
	const siteSidebars = additionalSidebars.filter(
		( sidebar ) => sidebar.group === 'site'
	);
	const advancedSidebars = additionalSidebars.filter(
		( sidebar ) => sidebar.group !== 'site'
	);

	return (
		<div
			// eslint-disable-next-line no-restricted-syntax
			id="kubio-main-sidebar"
			className={ classNames(
				'kubio-sidebar kubio-site-navigation-panel kubio-site-navigation-structure-panel'
			) }
		>
			<NestedSidebarRoot namespace={ name } main={ ROOT_SIDEBAR }>
				<NestedSidebar
					name={ ROOT_SIDEBAR }
					title={ __( 'General settings', 'kubio' ) }
				>
					<NestedSidebarGroup title={ __( 'Site', 'kubio' ) }>
						<NestedSidebarLink
							name={ 'site-identity' }
							label={ __( 'Site Identity', 'kubio' ) }
						/>
						<NestedSidebarLink
							name={ 'menus' }
							label={ __( 'Menus', 'kubio' ) }
						/>
						{ siteSidebars.map( ( sidebar ) => (
							<NestedSidebarLink
								key={ sidebar.name }
								name={ sidebar.name }
								label={ sidebar.title }
							/>
						) ) }
						<NestedSidebarLink
							name="contact-settings"
							label={
								<div className="kubio-contact-settings-accordion-title">
									<CallIcon />
									<span>
										{ __( 'Contact Settings', 'kubio' ) }
									</span>
								</div>
							}
						/>
						{ hasTranslator && (
							<NestedSidebarLink
								name={ 'multilanguage' }
								label={ __( 'Multilanguage', 'kubio' ) }
							/>
						) }
					</NestedSidebarGroup>

					<NestedSidebarGroup title={ __( 'Advanced', 'kubio' ) }>
						<NestedSidebarLink
							name={ 'additional-css' }
							label={ __( 'Additional CSS', 'kubio' ) }
						/>
						<AISettingsLink />
						{ advancedSidebars.map( ( sidebar ) => (
							<NestedSidebarLink
								key={ sidebar.name }
								name={ sidebar.name }
								label={ sidebar.title }
							/>
						) ) }
					</NestedSidebarGroup>

					{ /* the editor itself: each part on a screen of its own */ }
					<NestedSidebarGroup title={ __( 'Editor', 'kubio' ) }>
						<NestedSidebarLink
							name={ 'editor-general' }
							label={ __( 'Block editing', 'kubio' ) }
						/>
						<NestedSidebarLink
							name={ 'editor-canvas' }
							label={ __( 'Canvas', 'kubio' ) }
						/>
						{ getShowInternalFeatures() && (
							<NestedSidebarLink
								name={ 'editor-internal-tools' }
								label={ __( 'Internal tools', 'kubio' ) }
							/>
						) }
					</NestedSidebarGroup>
				</NestedSidebar>

				<NestedSidebar
					name="site-identity"
					title={ __( 'Site Identity', 'kubio' ) }
					parent={ ROOT_SIDEBAR }
				>
					<SiteIdentityPanel />
				</NestedSidebar>
				{
					<>
						<NestedSidebarMenusList />
						<NestedSidebarMenus />
					</>
				}
				<NestedSidebar
					name="contact-settings"
					title={ __( 'Contact Settings', 'kubio' ) }
					parent={ ROOT_SIDEBAR }
				>
					<SiteLeadsPanel />
				</NestedSidebar>

				<NestedSidebar
					name="ai-settings"
					title={ __( 'AI Settings', 'kubio' ) }
					parent={ ROOT_SIDEBAR }
				>
					<AISettingsPanel />
				</NestedSidebar>

				<NestedSidebar
					name="editor-general"
					title={ __( 'Block editing', 'kubio' ) }
					parent={ ROOT_SIDEBAR }
				>
					<EditorGeneralSettings />
				</NestedSidebar>

				<NestedSidebar
					name="editor-canvas"
					title={ __( 'Canvas', 'kubio' ) }
					parent={ ROOT_SIDEBAR }
				>
					<EditorCanvasSettings />
				</NestedSidebar>

				{ getShowInternalFeatures() && (
					<NestedSidebar
						name="editor-internal-tools"
						title={ __( 'Internal tools', 'kubio' ) }
						parent={ ROOT_SIDEBAR }
					>
						<EditorInternalTools />
					</NestedSidebar>
				) }

				<NestedSidebar
					name="additional-css"
					title={ __( 'Additional CSS', 'kubio' ) }
					parent={ ROOT_SIDEBAR }
				>
					<AdditionalCSSPanel />
				</NestedSidebar>

				{ hasTranslator && (
					<NestedSidebar
						name="multilanguage"
						title={ __( 'Multilanguage', 'kubio' ) }
						parent={ ROOT_SIDEBAR }
					>
						<MultilanguagePanel />
					</NestedSidebar>
				) }

				{ additionalSidebars.map( ( sidebar ) => (
					<NestedSidebar
						key={ sidebar.name }
						name={ sidebar.name }
						title={ sidebar.title }
						parent={ sidebar.parent || ROOT_SIDEBAR }
					>
						{ sidebar.render() }
					</NestedSidebar>
				) ) }
				{ /* <ContactSettingsArea parentAreaIdentifier={ 'document' } /> */ }
			</NestedSidebarRoot>
		</div>
	);
};
