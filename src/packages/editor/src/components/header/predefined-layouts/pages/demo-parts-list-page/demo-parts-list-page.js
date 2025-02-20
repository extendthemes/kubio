import { ModalLayout } from '../../modal-layout';

import { memo } from '@wordpress/element';
import { Sidebar } from '../demo-list-page/sidebar';
import { Content } from './content';
import { DemoPreviewPageWithContext } from '../demo-preview-page';
import { useDemoSitesData, useFilteredList } from '../../contexts';
import { DemoSiteImportPage } from '../demo-site-import-page';
import { __ } from '@wordpress/i18n';

const DemoPartsListPage = memo( ( props ) => {
	const { selectedDemoSlug, showDemoSiteImportPage, demoPartsIsLoaded } =
		useDemoSitesData();
	const { list: demoPartsList } = useFilteredList();
	return (
		<>
			{ selectedDemoSlug && <DemoPreviewPageWithContext { ...props } /> }
			{ showDemoSiteImportPage && <DemoSiteImportPage /> }
			<ModalLayout
				{ ...props }
				className="kubio-predefined-layouts__demo-part-list-page"
				isLoading={ ! demoPartsIsLoaded }
				items={ demoPartsList }
				sidebar={
					<Sidebar
						searchPlaceholder={ __( 'Find a page…', 'kubio' ) }
					/>
				}
				pageContent={ <Content /> }
				emptyContent={ __( 'No Page Found', 'kubio' ) }
			/>
		</>
	);
} );

export { DemoPartsListPage };
