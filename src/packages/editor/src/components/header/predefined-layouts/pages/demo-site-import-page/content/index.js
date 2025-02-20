import { ModalLayout } from '../../../modal-layout';
import { __ } from '@wordpress/i18n';
import { useDemoSitesData } from '../../../contexts';
import { memo } from '@wordpress/element';
import { ImportContent } from './import-content';

const Content = memo( () => {
	const { currentDemoSite } = useDemoSitesData();
	const demoSiteLabel = currentDemoSite?.label;
	return (
		<ModalLayout.Page.Content>
			<ModalLayout.Page.Content.Title>
				<span className="kubio-predefined-layouts__preview-page__content__title__name">
					{ demoSiteLabel }
				</span>
			</ModalLayout.Page.Content.Title>
			<ImportContent />
		</ModalLayout.Page.Content>
	);
} );

export { Content };
