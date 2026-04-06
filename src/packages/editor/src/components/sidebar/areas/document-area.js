import { usePageTitle } from '@kubio/core';
import { useUIVersion } from '@kubio/core-hooks';
import { fromHtmlEntities } from '@kubio/utils';
import { __ } from '@wordpress/i18n';
import SectionsList from '../sections-list';
import SidebarArea from '../sidebar-area';
import { AiSettings } from './ai-settings';
import { BlogImportArea } from './blog-import';
import GeneralSettingsArea from './general-settings';
import MenusSettingsArea from './menus-settings';
import PageSettingsArea from './page-settings';
import { StylePresetsArea } from './style-presets';
import ContactSettingsArea from './contact-settings';

export default function DocumentArea( {
	beforeSectionsList,
	afterSectionsList,
} ) {
	const pageTitle = usePageTitle();
	const { uiVersion: KUBIO_UI_VERSION } = useUIVersion();

	return (
		<SidebarArea
			title={
				<>
					<span className="preview-notice">
						{ __( 'You are editing', 'kubio' ) }
					</span>
					<span className="panel-title site-title">
						{ fromHtmlEntities( pageTitle ) }
					</span>
				</>
			}
			areaIdentifier="document"
		>
			{ beforeSectionsList }
			{ KUBIO_UI_VERSION === 1 && (
				<PageSettingsArea parentAreaIdentifier={ 'document' } />
			) }

			<BlogImportArea />

			<StylePresetsArea parentAreaIdentifier={ 'document' } />
			<SectionsList />

			<AiSettings />
			{ KUBIO_UI_VERSION === 2 && (
				<PageSettingsArea parentAreaIdentifier={ 'document' } />
			) }

			<GeneralSettingsArea parentAreaIdentifier={ 'document' } />
			<MenusSettingsArea parentAreaIdentifier={ 'document' } />
			<ContactSettingsArea parentAreaIdentifier={ 'document' } />
			{ afterSectionsList }
		</SidebarArea>
	);
}
