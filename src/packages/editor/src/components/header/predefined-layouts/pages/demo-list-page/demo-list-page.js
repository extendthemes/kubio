import { ModalLayout } from '../../modal-layout';
import { useDemoSitesData, useFilteredList } from '../../contexts';
import { Sidebar } from './sidebar';
import { memo } from '@wordpress/element';
import { Content } from './content';
import { DemoPreviewPageWithContext } from '../demo-preview-page';
import { DemoSiteImportPage } from '../demo-site-import-page';
import { __ } from '@wordpress/i18n';

const DemoListPage = memo( ( props ) => {
	const { selectedDemoSlug, showDemoSiteImportPage } = useDemoSitesData();
	const { list: demoList } = useFilteredList();
	return (
		<>
			{ selectedDemoSlug && <DemoPreviewPageWithContext { ...props } /> }
			{ showDemoSiteImportPage && <DemoSiteImportPage /> }
			<ModalLayout
				{ ...props }
				className="kubio-predefined-layouts__demo-list-page"
				items={ demoList }
				sidebar={ <Sidebar /> }
				pageContent={ <Content /> }
				emptyContent={ __( 'No Starter Site Found', 'kubio' ) }
			/>
		</>
	);
} );

export { DemoListPage };
