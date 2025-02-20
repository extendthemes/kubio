import { ModalLayout } from '../../modal-layout';
import { ScreenshotPreview } from '../../common';
import { __ } from '@wordpress/i18n';
import { memo } from '@wordpress/element';
import { useDemoSitesData } from '../../contexts';

const Sidebar = memo( () => {
	const { currentDemoSite } = useDemoSitesData();
	return (
		<ModalLayout.Sidebar className="kubio-predefined-layouts__preview-page__sidebar">
			<ModalLayout.Sidebar.Header>
				{ __( 'Import Starter Site', 'kubio' ) }
			</ModalLayout.Sidebar.Header>
			<ModalLayout.Sidebar.Content>
				<ScreenshotPreview
					showAnimationAtLoad={ true }
					{ ...currentDemoSite }
					showFavorite={ false }
					showLabel={ false }
				/>
			</ModalLayout.Sidebar.Content>
			<ModalLayout.Sidebar.Footer>
				<div className="d-flex justify-content-end align-items-center">
					<a
						href={ currentDemoSite?.preview }
						target="_blank"
						rel="noreferrer"
					>
						{ __( 'Preview starter site', 'kubio' ) }
					</a>
				</div>
			</ModalLayout.Sidebar.Footer>
		</ModalLayout.Sidebar>
	);
} );

export { Sidebar };
