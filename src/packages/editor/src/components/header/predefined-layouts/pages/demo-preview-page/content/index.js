import { memo, useCallback, useMemo } from '@wordpress/element';
import { useDemoSitesData } from '../../../contexts';
import { ModalLayout } from '../../../modal-layout';

import {
	AdvancedSettings,
	PredefinedLayoutsAdvancedSettings,
} from '../advanced-settings';

import { BasicContent } from './basic-content';
import { ContentWithFreePro } from './content-with-free-pro';

const ListContent = memo( () => {
	const { currentDemoSite } = useDemoSitesData();

	const demoSiteLabel = currentDemoSite?.label;
	const hasRelatedDemoSite = useMemo( () => {
		return !! currentDemoSite?.relatedDemoSite;
	}, [ currentDemoSite ] );

	const Content = hasRelatedDemoSite ? ContentWithFreePro : BasicContent;

	return (
		<ModalLayout.Page.Content>
			<ModalLayout.Page.Content.Title>
				<div className="kubio-predefined-layouts__preview-page__content__title">
					<div className="d-flex justify-content-between align-items-center">
						<span className="kubio-predefined-layouts__preview-page__content__title__name">
							{ demoSiteLabel }
						</span>
						<AdvancedSettings />
					</div>
					<PredefinedLayoutsAdvancedSettings.Slot />
				</div>
			</ModalLayout.Page.Content.Title>

			<Content />
		</ModalLayout.Page.Content>
	);
} );

export { ListContent };
