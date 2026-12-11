import { memo } from '@wordpress/element';
import { __ } from '@wordpress/i18n';
import { PluginsList } from './plugins-list';
import { useDemoSitesData } from '../../../contexts';
import _ from 'lodash';

const ImportContent = memo( () => {
	const { currentDemoSite } = useDemoSitesData();
	const hasPlugins = ! _.isEmpty( currentDemoSite?.plugins );
	return (
		<div className="kubio-predefined-layouts__demo-site-import-page__import-panel">
			<div>
				<div className="kubio-predefined-layouts__demo-site-import-page__import-panel__title">
					{ __( 'You are about to import a demo site', 'kubio' ) }
				</div>
				<ul>
					<li>
						{ __(
							'Current pages will be moved to trash. You can restore the content back at any time.',
							'kubio'
						) }
					</li>
					<li>
						{ __(
							'Posts, pages, images, widgets, menus and other theme settings will get imported.',
							'kubio'
						) }
					</li>
					<li className="text-danger">
						{ __(
							'Your current design will be completely overwritten by the new template. This process is irreversible. If you wish to be able to go back to the current design, please create a backup of your site before proceeding with the import.',
							'kubio'
						) }
					</li>
				</ul>
			</div>
			{ hasPlugins && (
				<div>
					<div className="kubio-predefined-layouts__demo-site-import-page__import-panel__title">
						{ __(
							'The following plugins will be installed as they are part of the demo',
							'kubio'
						) }
					</div>

					<ul className="kubio-predefined-layouts__demo-site-import-page__plugins-list">
						<PluginsList />
					</ul>
				</div>
			) }
		</div>
	);
} );

export { ImportContent };
