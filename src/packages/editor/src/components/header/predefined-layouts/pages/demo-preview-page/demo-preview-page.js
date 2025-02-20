import { ModalLayout } from '../../modal-layout';
import { useDemoPartsList } from './use-demo-parts-list';
import { memo } from '@wordpress/element';
import { PreviewSidebar } from './preview-sidebar';
import { ListContent } from './content';
import { DemoPartImporter, useDemoPartsImport } from './demo-part-importer';
import { Footer } from './footer';

const DemoPreviewPage = memo( ( props ) => {
	const { currentDemoParts, demoPartsIsLoaded } = useDemoPartsList();
	const { demoPartThatIsImporting } = useDemoPartsImport();

	return (
		<>
			{ demoPartThatIsImporting && <DemoPartImporter /> }

			<ModalLayout
				{ ...props }
				isLoading={ ! demoPartsIsLoaded }
				className="kubio-predefined-layouts__preview-page"
				items={ currentDemoParts }
				sidebar={ <PreviewSidebar /> }
				pageContent={ <ListContent /> }
				pageFooter={ <Footer /> }
			/>
		</>
	);
} );

export { DemoPreviewPage };
